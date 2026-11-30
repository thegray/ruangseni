import { cache } from "react";
import config from "@payload-config";
import { getPayload } from "payload";
import type { Artist as ArtistDoc, Media } from "@/payload-types";
import type { Artist, Work } from "./data";

/** The resized copies as a srcset. The original joins in only when it is smaller than the largest copy would be. */
function srcSet(m: Media) {
  const { small, medium, large, xlarge } = m.sizes ?? {};
  return [small, medium, large, xlarge?.url ? xlarge : m]
    .flatMap((s) => (s?.url && s.width ? `${s.url} ${s.width}w` : []))
    .join(", ");
}

export type CatalogueWork = Work & { id: number; artistName: string; description?: string };

/** Public works from the database, in the shape the site's components use. Oldest first. */
export const getCatalogue = cache(async (): Promise<CatalogueWork[]> => {
  const payload = await getPayload({ config });
  // shortcut: loads every work because the page filters in the browser; paginate once there are several hundred.
  const { docs } = await payload.find({
    collection: "artworks",
    overrideAccess: false, // as an anonymous visitor: no drafts, no private fields
    depth: 1,
    pagination: false,
    sort: "createdAt",
  });
  return docs.map((d) => {
    const artist = d.artist as ArtistDoc; // populated by depth 1
    const image = d.image as Media;
    return {
      id: d.id,
      slug: d.slug,
      title: d.name,
      originalTitle: d.originalTitle ?? undefined,
      description: d.description ?? undefined,
      artist: artist.slug,
      artistName: artist.name,
      medium: d.medium,
      size: d.size.w != null && d.size.h != null ? { w: d.size.w, h: d.size.h, unit: d.size.unit } : undefined,
      image: image.url!,
      imageSet: srcSet(image),
      pixels: { w: image.width!, h: image.height! },
      ipStatus: d.ipStatus,
      category: d.category,
      sold: d.artStatus === "sold",
    };
  });
});

/** The artworks chosen for the home page in /admin, without any that are hidden from the site. */
export async function getHome() {
  const payload = await getPayload({ config });
  const [works, home] = await Promise.all([getCatalogue(), payload.findGlobal({ slug: "home", depth: 0 })]);
  const byId = new Map<unknown, CatalogueWork>(works.map((w) => [w.id, w]));
  return {
    works,
    hero: byId.get(home.hero) ?? works.at(0),
    curatorsPick: (home.curatorsPick ?? []).flatMap((id) => byId.get(id) ?? []),
  };
}

const portrait = (m: Media | null | undefined) => (m ? { portrait: m.url!, portraitSet: srcSet(m) } : {});

/** Public artists from the database, in the shape the site's components use. Oldest first. */
export const getArtists = cache(async (): Promise<Artist[]> => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "artists",
    overrideAccess: false, // as an anonymous visitor: no drafts, no contact details
    depth: 1,
    pagination: false,
    sort: "createdAt",
  });
  return docs.map((d) => ({
    slug: d.slug,
    name: d.name,
    ...portrait(d.portrait as Media | null | undefined),
    discipline: d.category,
    bornPlace: d.bornPlace ?? undefined,
    bornYear: d.bornYear ?? undefined,
    base: d.location,
    province: d.province,
    education: d.education ?? undefined,
    short: d.short ?? undefined,
    bio: d.bio?.split(/\n\s*\n/).filter((p) => p.trim()) ?? [],
    themes: d.themes ?? [],
    awards: d.awards ?? [],
    exhibitions: (d.exhibitions ?? []).map((e) => ({ ...e, note: e.note ?? undefined })),
    memberSince: d.memberSince ?? undefined,
  }));
});
