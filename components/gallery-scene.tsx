"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, useGLTF, useTexture } from "@react-three/drei";
import { Box3, Euler, Line3, Mesh, SRGBColorSpace, Vector3 } from "three";
import { MeshBVH } from "three-mesh-bvh";
import { sizeCm } from "@/lib/data";
import type { GalleryRoom, GalleryWork } from "./gallery-view";

type Vec3 = [number, number, number];

// Largest painting a wall slot fits (metres); the slot finder checks a 1.5 x 1.3 m clear patch.
const MAX_W = 1.4;
const MAX_H = 1.2;

export function viewpoint(slot: GalleryRoom["slots"][number]): { position: Vec3; target: Vec3 } {
  const [x, y, z] = slot.position;
  const [nx, , nz] = slot.normal;
  const d = slot.distance;
  return { position: [x + nx * d, y, z + nz * d], target: [x, y, z] };
}

function Room({ url }: { url: string }) {
  const { scene } = useGLTF(url, "/draco/");
  return <primitive object={scene} />;
}

function Painting({
  work,
  slot,
  onSelect,
}: {
  work: GalleryWork;
  slot: GalleryRoom["slots"][number];
  onSelect: () => void;
}) {
  const texture = useTexture(work.image, (t) => {
    t.colorSpace = SRGBColorSpace;
  });
  // Catalogue size in cm sets the scale; image pixels set the aspect so the picture is never stretched.
  // A work without a size hangs one metre wide.
  const cm = sizeCm(work) ?? { w: 100, h: (100 * work.pixels.h) / work.pixels.w };
  const scale = Math.min(1, MAX_W / (cm.w / 100), MAX_H / (cm.h / 100));
  const w = (cm.w / 100) * scale;
  const h = w * (work.pixels.h / work.pixels.w);
  const [nx, , nz] = slot.normal;
  const [x, y, z] = slot.position;

  return (
    <group
      position={[x, y, z]}
      rotation={[0, Math.atan2(nx, nz), 0]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta < 6) onSelect(); // a longer move was a drag to look around, not a click
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[w + 0.06, h + 0.06, 0.04]} />
        <meshStandardMaterial color="#1b1b1a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.041]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={texture} roughness={0.85} />
      </mesh>
    </group>
  );
}

const GRAVITY = 9.8;
const EYE = 1.6; // eye height; the body is a capsule from the floor to the eyes
const RADIUS = 0.3;
const WALK = 8; // acceleration; with the damping below this tops out near 2 m/s, Shift doubles it
const TURN = 1.8; // Q/E turning speed, radians per second
const UP = new Vector3(0, 1, 0);

// First-person walker: a capsule pushed out of the room's triangles each frame, so walls and floors block it.
// Collision follows the three-mesh-bvh character controller example.
function Player({
  collision,
  slots,
  spawn,
  onLook,
}: {
  collision: string;
  slots: GalleryRoom["slots"];
  spawn: { position: Vec3; target: Vec3 };
  onLook: (i: number | null) => void;
}) {
  const camera = useThree((s) => s.camera);
  const canvas = useThree((s) => s.gl.domElement);
  const { scene } = useGLTF(collision, "/draco/");
  const world = useMemo(() => {
    let geometry = null;
    scene.traverse((o) => {
      if (o instanceof Mesh) geometry = o.geometry; // the collision file holds one merged mesh in world space
    });
    return new MeshBVH(geometry!);
  }, [scene]);
  // capsule core line from the lower to the upper sphere centre
  const body = useMemo(() => new Line3(), []);
  const keys = useRef(new Set<string>());
  const v = useRef({
    vel: new Vector3(),
    onFloor: false,
    look: null as number | null,
    fwd: new Vector3(),
    side: new Vector3(),
    to: new Vector3(),
    box: new Box3(),
    seg: new Line3(),
    triPoint: new Vector3(),
    capPoint: new Vector3(),
  });

  // place the walker at the room entrance, or in front of a painting picked with the arrows
  const [px, py, pz] = spawn.position;
  const [tx, ty, tz] = spawn.target;
  useEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    body.start.set(px, py - EYE + RADIUS, pz);
    body.end.set(px, py, pz);
    v.current.vel.set(0, 0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- spawn identity is the trigger
  }, [camera, body, spawn]);

  // drag to look around; no pointer lock, so walking needs no click first
  useEffect(() => {
    const look = new Euler(0, 0, 0, "YXZ");
    let dragging = false;
    const start = () => (dragging = true);
    const stop = () => (dragging = false);
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      look.setFromQuaternion(camera.quaternion);
      look.y -= e.movementX * 0.004;
      look.x = Math.max(-1.2, Math.min(1.2, look.x - e.movementY * 0.004));
      camera.quaternion.setFromEuler(look);
    };
    canvas.addEventListener("pointerdown", start);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointermove", move);
    return () => {
      canvas.removeEventListener("pointerdown", start);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointermove", move);
    };
  }, [camera, canvas]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (!document.querySelector("dialog[open]")) keys.current.add(e.code); // no walking behind the popup
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    const clear = () => keys.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  const tick = (delta: number) => {
    const s = v.current;
    const k = keys.current;
    const steps = 5; // small substeps keep fast movement from tunnelling through thin walls
    const dt = Math.min(0.05, delta) / steps;
    const turn = (k.has("KeyQ") ? 1 : 0) - (k.has("KeyE") ? 1 : 0);
    if (turn) camera.rotateOnWorldAxis(UP, turn * TURN * Math.min(0.05, delta));
    camera.getWorldDirection(s.fwd).setY(0).normalize();
    s.side.crossVectors(s.fwd, camera.up);
    for (let i = 0; i < steps; i++) {
      const a = WALK * (k.has("ShiftLeft") || k.has("ShiftRight") ? 2 : 1) * dt;
      if (k.has("KeyW")) s.vel.addScaledVector(s.fwd, a);
      if (k.has("KeyS")) s.vel.addScaledVector(s.fwd, -a);
      if (k.has("KeyD")) s.vel.addScaledVector(s.side, a);
      if (k.has("KeyA")) s.vel.addScaledVector(s.side, -a);

      const damping = Math.exp(-4 * dt); // footsteps stop quickly when keys are released
      s.vel.x *= damping;
      s.vel.z *= damping;
      if (!s.onFloor) s.vel.y -= GRAVITY * dt;
      s.to.copy(s.vel).multiplyScalar(dt);
      body.start.add(s.to);
      body.end.add(s.to);

      // push the capsule out of every triangle it overlaps
      s.seg.copy(body);
      s.box.makeEmpty().expandByPoint(s.seg.start).expandByPoint(s.seg.end);
      s.box.min.addScalar(-RADIUS);
      s.box.max.addScalar(RADIUS);
      world.shapecast({
        intersectsBounds: (box) => box.intersectsBox(s.box),
        intersectsTriangle: (tri) => {
          const d = tri.closestPointToSegment(s.seg, s.triPoint, s.capPoint);
          if (d < RADIUS) {
            const dir = s.capPoint.sub(s.triPoint).normalize();
            s.seg.start.addScaledVector(dir, RADIUS - d);
            s.seg.end.addScaledVector(dir, RADIUS - d);
          }
        },
      });
      const push = s.to.subVectors(s.seg.start, body.start);
      // pushed upward more than gravity moved us down means we are standing on something
      s.onFloor = push.y > Math.abs(dt * s.vel.y * 0.25);
      body.start.add(push);
      body.end.add(push);
      if (s.onFloor) s.vel.y = Math.max(0, s.vel.y);
      else if (push.lengthSq() > 0) s.vel.addScaledVector(push.normalize(), -push.dot(s.vel)); // slide along walls
    }
    camera.position.copy(body.end);

    // the painting closest to the centre of the view, within 6 m, is the one shown in the info bar
    camera.getWorldDirection(s.fwd);
    let best: number | null = null;
    let bestAim = 0.9; // roughly within 25 degrees of straight ahead
    slots.forEach((slot, i) => {
      s.to.set(...slot.position).sub(camera.position);
      const d = s.to.length();
      s.to.divideScalar(d);
      // hanging on the side of the wall you are on (not the back of the same wall)
      const facesYou = s.to.x * slot.normal[0] + s.to.z * slot.normal[2] < 0;
      const aim = s.to.dot(s.fwd);
      if (d < 6 && facesYou && aim > bestAim) {
        best = i;
        bestAim = aim;
      }
    });
    if (best !== s.look) onLook((s.look = best));
  };
  useFrame((_, delta) => tick(delta));

  return null;
}

export default function GalleryScene({
  room,
  works,
  go,
  onSelect,
  onLook,
}: {
  room: GalleryRoom;
  works: GalleryWork[];
  go: { stop: number | null }; // a new object teleports the walker, even to the same stop again
  onSelect: (i: number) => void;
  onLook: (i: number | null) => void;
}) {
  const hung = works.slice(0, room.slots.length);
  const spawn = useMemo(
    () => (go.stop === null ? room.camera : viewpoint(room.slots[go.stop])),
    [room, go],
  );

  return (
    <Canvas camera={{ fov: 55, position: room.camera.position, near: 0.05, far: 200 }} dpr={[1, 2]}>
      <Suspense fallback={null}>
        <Room url={room.model} />
        {hung.map((work, i) => (
          <Painting key={work.slug} work={work} slot={room.slots[i]} onSelect={() => onSelect(i)} />
        ))}
        <Environment files={room.environment} environmentIntensity={0.45} />
        <Player collision={room.collision} slots={room.slots.slice(0, hung.length)} spawn={spawn} onLook={onLook} />
      </Suspense>
      <hemisphereLight args={["#ffffff", "#8a8680", 0.35]} />
    </Canvas>
  );
}
