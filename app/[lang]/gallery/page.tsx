import { statSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { getArtist, works } from "@/lib/data";
import { GalleryView, type GalleryRoom } from "@/components/gallery-view";
import artRoom from "@/public/gallery/art-room.json";
import brutalist from "@/public/gallery/brutalist.json";
import { getI18n } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.gallery.metaTitle, description: t.gallery.metaDescription };
}

// Models and wall slots are exported from the Blender files; re-export with scripts/export-gallery.py.
type RoomData = Omit<GalleryRoom, "download" | "camera" | "slots" | "label" | "description">;
type Exported = Pick<GalleryRoom, "camera" | "slots">;
const room = (data: RoomData, exported: Exported) => ({
  ...data,
  ...exported,
  download: statSync(join(process.cwd(), "public", data.model)).size,
});

const rooms = [
  room(
    {
      id: "hall",
      model: "/gallery/brutalist.glb",
      collision: "/gallery/brutalist-collision.glb",
      preview: "/gallery/brutalist.jpg",
      credit: { name: "davzeppelin", url: "https://www.cgtrader.com/designers/davzeppelin?utm_source=credit&utm_source=credit_item_page" },
    },
    brutalist as Exported,
  ),
  room(
    {
      id: "white",
      model: "/gallery/art-room.glb",
      collision: "/gallery/art-room-collision.glb",
      preview: "/gallery/art-room.jpg",
      credit: { name: "allrounder18", url: "https://www.cgtrader.com/designers/allrounder18?utm_source=credit&utm_source=credit_item_page" },
    },
    artRoom as Exported,
  ),
];

export default async function GalleryPage() {
  const { t } = await getI18n();
  const named: GalleryRoom[] = rooms.map((r) => ({ ...r, ...t.gallery.rooms[r.id as keyof typeof t.gallery.rooms] }));
  const hung = works.map(({ slug, title, medium, size, image, pixels, artist }) => ({
    slug,
    title,
    medium,
    size,
    image,
    pixels,
    artistName: getArtist(artist)?.name ?? "",
  }));
  return <GalleryView rooms={named} works={hung} />;
}
