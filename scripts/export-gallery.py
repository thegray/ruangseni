# Re-export a gallery model after editing it in Blender:
#   blender -b path/to/Art_Room.blend --python scripts/export-gallery.py -- public/gallery art-room
#   blender -b path/to/brutalist_A_final.blend --python scripts/export-gallery.py -- public/gallery brutalist
# Writes <slug>.glb (Draco-compressed) and <slug>.json (wall slots for paintings + the file's camera view).
# The site reads the .glb, .jpg and .hdr files from the public R2 bucket: upload them to a new gallery/vN folder there
# and change GALLERY in app/[lang]/gallery/page.tsx. A new folder keeps cached models from mixing with new slots.
# Procedural materials export as flat colours; bake them to image textures in Blender for full detail.
import bpy, sys, json, math, mathutils, os
from mathutils.bvhtree import BVHTree
out, slug = sys.argv[-2], sys.argv[-1]
dg = bpy.context.evaluated_depsgraph_get()
objs = [o for o in bpy.data.objects if o.type == 'MESH' and not o.hide_render and o.visible_get()]
print("HIDDEN", [o.name for o in bpy.data.objects if o.type=='MESH' and o not in objs])
def collect(dg):
    # object_instances includes geometry-node instances (e.g. wall panels), which plain objects miss
    verts, polys, pieces = [], [], []  # pieces: vertex and face ranges per mesh
    for inst in dg.object_instances:
        ev = inst.object
        if ev.type != 'MESH' or (not inst.is_instance and ev.original not in objs): continue
        m = ev.to_mesh(); mw = inst.matrix_world.copy()
        base = len(verts)
        verts += [mw @ v.co for v in m.vertices]
        polys += [[base + i for i in p.vertices] for p in m.polygons]
        pieces.append((base, len(verts), len(polys) - len(m.polygons), len(polys)))
        ev.to_mesh_clear()
    return verts, polys, pieces

verts, polys, _ = collect(dg)
print("FACES", len(polys))
bvh = BVHTree.FromPolygons(verts, polys)
V = mathutils.Vector
H = 1.6  # centre height of a hung painting

def flat(p, n, t, hw, hh):
    # all probes in a hw x hh patch must hit the wall at the same depth: flat and nothing in front
    # probe every ~12 cm so thin mouldings and frame edges are caught
    nx, nz = int(2 * hw / 0.12) + 1, int(2 * hh / 0.12) + 1
    for dx in (-hw + 2 * hw * i / (nx - 1) for i in range(nx)):
        for dz in (-hh + 2 * hh * k / (nz - 1) for k in range(nz)):
            o = p + n * 0.6 + t * dx + V((0, 0, dz))
            hit = bvh.ray_cast(o, -n, 1.0)
            if hit[0] is None or abs(hit[3] - 0.6) > 0.025: return False
    return True

def inside(o):
    # standing in a room: floor ~1.6 m below and a ceiling above
    down, up = bvh.ray_cast(o, V((0,0,-1)), 3), bvh.ray_cast(o, V((0,0,1)), 8)
    return bool(down[0] and abs(down[3] - H) < 0.1 and down[1].z > 0.9 and up[0] and up[1].z < -0.9)

# Flood-fill from the file's camera so only space a visitor can walk to gets paintings (not exterior walls).
STEP = 0.5
cam = bpy.context.scene.camera
dirs = [V((1,0,0)), V((-1,0,0)), V((0,1,0)), V((0,-1,0))]
key = lambda x, y: (round(x / STEP), round(y / STEP))
start = key(cam.matrix_world.translation.x, cam.matrix_world.translation.y)
seen, todo = {start}, [start]
while todo:
    i, j = todo.pop()
    o = V((i * STEP, j * STEP, H))
    for d in dirs:
        nb = (i + int(d.x), j + int(d.y))
        if nb in seen or bvh.ray_cast(V((o.x, o.y, 1.0)), d, STEP)[0] or bvh.ray_cast(o, d, STEP)[0]: continue
        if inside(V((nb[0] * STEP, nb[1] * STEP, H))): seen.add(nb); todo.append(nb)
print("CELLS", len(seen))

cands = []
for i, j in sorted(seen):
    o = V((i * STEP, j * STEP, H))
    for d in dirs:
        hit = bvh.ray_cast(o, d, 15)
        if hit[0] and hit[3] > 1.5 and hit[1].dot(d) < -0.95:
            cands.append((hit[0], V((round(hit[1].x), round(hit[1].y), 0))))

slots = []
for p, n in cands:
    t = V((-n.y, n.x, 0))
    p = V((p.x, p.y, H))
    if any((p - s[0]).length < 2.0 for s in slots): continue
    if flat(p, n, t, 0.75, 0.65): slots.append((p, n))
# order as a walking tour: start at the camera, always go to the nearest unvisited painting
tour, here = [], cam.matrix_world.translation.copy(); here.z = H
while slots:
    nxt = min(slots, key=lambda sl: (sl[0] + sl[1] - here).length)
    slots.remove(nxt); tour.append(nxt); here = nxt[0] + nxt[1]
slots = tour
# Blender Z-up -> glTF Y-up: (x, y, z) -> (x, z, -y)
g = lambda v: [round(v.x, 3), round(v.z, 3), round(-v.y, 3)]
def view_distance(p, n):
    # stand up to 2.6 m back from the painting, but stop short of whatever is behind the viewer
    hit = bvh.ray_cast(p + n * 0.05, n, 3.0)
    return round(min(2.6, hit[3] - 0.35) if hit[0] else 2.6, 2)

data = {
  "slots": [{"position": g(p), "normal": g(n), "distance": view_distance(p, n)} for p, n in slots],
  "camera": {"position": g(cam.matrix_world.translation),
             "target": g(cam.matrix_world.translation + cam.matrix_world.to_quaternion() @ V((0,0,-6)))},
}
print("SLOTS", len(slots))
# Drop image textures missing from disk; otherwise the exporter keeps their factors (e.g. full-white emission).
for mat in bpy.data.materials:
    if not mat.use_nodes: continue
    for n in list(mat.node_tree.nodes):
        if n.type == 'TEX_IMAGE' and n.image and not n.image.packed_file and not os.path.exists(bpy.path.abspath(n.image.filepath)):
            print("MISSING", mat.name, n.image.filepath); mat.node_tree.nodes.remove(n)

# Preview image for the room picker, rendered from the file's camera before materials are flattened.
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items} else 'BLENDER_EEVEE_NEXT'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1600, 1000, 100
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 82
sc.render.filepath = f"{out}/{slug}.jpg"
bpy.ops.render.render(write_still=True)

# glTF can't carry procedural shaders; flatten each procedural base colour to its colour-ramp average.
for mat in bpy.data.materials:
    if not mat.use_nodes: continue
    ramps = [e.color for n in mat.node_tree.nodes if n.type == 'VALTORGB' for e in n.color_ramp.elements]
    for n in mat.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED' and ramps and n.inputs['Base Color'].is_linked and not any(
                l.from_node.type == 'TEX_IMAGE' for l in n.inputs['Base Color'].links):
            n.inputs['Base Color'].default_value = [sum(c[i] for c in ramps) / len(ramps) for i in range(4)]
            for l in list(n.inputs['Base Color'].links): mat.node_tree.links.remove(l)
            print("FLAT", mat.name, [round(v, 2) for v in n.inputs['Base Color'].default_value[:3]])
bpy.ops.export_scene.gltf(filepath=f"{out}/{slug}.glb", export_format='GLB', use_renderable=True, export_apply=True,
    export_cameras=False, export_lights=False, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
data["download"] = os.path.getsize(f"{out}/{slug}.glb")  # bytes, shown before entering the room
json.dump(data, open(f"{out}/{slug}.json", "w"), indent=1)

# Collision proxy for first-person walking: only meshes at walking height next to reachable floor,
# with flat areas dissolved so the browser can build its collision tree quickly.
# Bevels and subdivision only add detail, so turn them off for the collision shape.
for o in objs:
    for md in o.modifiers:
        if md.type in {'BEVEL', 'SUBSURF', 'WEIGHTED_NORMAL'}: md.show_viewport = md.show_render = False
verts, polys, pieces = collect(bpy.context.evaluated_depsgraph_get())
keep = []
for v0, v1, f0, f1 in pieces:
    xs, ys, zs = [v.x for v in verts[v0:v1]], [v.y for v in verts[v0:v1]], [v.z for v in verts[v0:v1]]
    if not xs or max(zs) < -0.3 or min(zs) > 2.0: continue
    if any(min(xs) - 1 <= i * STEP <= max(xs) + 1 and min(ys) - 1 <= j * STEP <= max(ys) + 1 for i, j in seen):
        keep += polys[f0:f1]
used = sorted({i for p in keep for i in p}); remap = {old: new for new, old in enumerate(used)}
col = bpy.data.meshes.new("collision")
col.from_pydata([verts[i] for i in used], [], [[remap[i] for i in p] for p in keep])
ob = bpy.data.objects.new("collision", col); bpy.context.scene.collection.objects.link(ob)
dec = ob.modifiers.new("dissolve", 'DECIMATE'); dec.decimate_type = 'DISSOLVE'; dec.angle_limit = math.radians(2)
ob.modifiers.new("tri", 'TRIANGULATE')
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
print("COLLISION faces", len(keep), "->", len(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh().polygons))
bpy.ops.export_scene.gltf(filepath=f"{out}/{slug}-collision.glb", export_format='GLB', use_selection=True, export_apply=True,
    export_materials='NONE', export_normals=False, export_texcoords=False, export_draco_mesh_compression_enable=True)
