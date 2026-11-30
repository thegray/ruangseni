import type { Metadata } from "next";
import { getCatalogue } from "@/lib/catalogue";
import { GalleryView, type GalleryRoom } from "@/components/gallery-view";
import artRoom from "@/public/gallery/art-room.json";
import brutalist from "@/public/gallery/brutalist.json";
import { getI18n } from "@/lib/i18n-server";

// Works come from /admin; changes show up within a minute.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.gallery.metaTitle, description: t.gallery.metaDescription };
}

// Room files in the public R2 bucket. Models and wall slots are exported from the Blender files; see scripts/export-gallery.py.
const GALLERY = `${process.env.R2_PUBLIC_URL?.replace(/\/+$/, "")}/gallery/v1`;

type RoomData = Omit<GalleryRoom, "download" | "camera" | "slots" | "label" | "description" | "environment">;
type Exported = Pick<GalleryRoom, "camera" | "slots" | "download">;
const room = (data: RoomData, exported: Exported) => ({
  ...data,
  ...exported,
  environment: `${GALLERY}/env.hdr`,
});

const rooms = [
  room(
    {
      id: "hall",
      model: `${GALLERY}/brutalist.glb`,
      collision: `${GALLERY}/brutalist-collision.glb`,
      preview: `${GALLERY}/brutalist.jpg`,
      credit: { name: "davzeppelin", url: "https://www.cgtrader.com/designers/davzeppelin?utm_source=credit&utm_source=credit_item_page" },
    },
    brutalist as Exported,
  ),
  room(
    {
      id: "white",
      model: `${GALLERY}/art-room.glb`,
      collision: `${GALLERY}/art-room-collision.glb`,
      preview: `${GALLERY}/art-room.jpg`,
      credit: { name: "allrounder18", url: "https://www.cgtrader.com/designers/allrounder18?utm_source=credit&utm_source=credit_item_page" },
    },
    artRoom as Exported,
  ),
];

export default async function GalleryPage() {
  const { t } = await getI18n();
  const named: GalleryRoom[] = rooms.map((r) => ({ ...r, ...t.gallery.rooms[r.id as keyof typeof t.gallery.rooms] }));
  const hung = (await getCatalogue()).map(({ slug, title, medium, size, image, pixels, artistName }) => ({
    slug,
    title,
    medium,
    size,
    image,
    pixels,
    artistName,
  }));
  return <GalleryView rooms={named} works={hung} />;
}
