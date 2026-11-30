// Copies the artists and works in lib/data.ts, with their images, into Payload and R2.
// Safe to run again: anything whose slug already exists is skipped.
//   bun run payload run scripts/seed-catalogue.ts
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import config from "@payload-config";
import { getPayload } from "payload";
import { artists, works } from "@/lib/data";

const payload = await getPayload({ config });

async function existing(collection: "artists" | "artworks", slug: string) {
  const { docs } = await payload.find({ collection, where: { slug: { equals: slug } }, depth: 0, limit: 1 });
  return docs[0]?.id;
}

async function upload(src: string, name: string, alt: string) {
  // A run that stopped halfway may have left the image behind.
  const { docs } = await payload.find({ collection: "media", where: { filename: { equals: name } }, limit: 1 });
  if (docs[0]) return docs[0].id;
  const file = path.join(process.cwd(), "public", src);
  const media = await payload.create({
    collection: "media",
    data: { alt },
    file: { data: readFileSync(file), mimetype: "image/jpeg", name, size: statSync(file).size },
  });
  return media.id;
}

const artistIds: Record<string, number> = {};
for (const { portrait, base, discipline, bio, ...a } of artists) {
  artistIds[a.slug] =
    (await existing("artists", a.slug)) ??
    (
      await payload.create({
        collection: "artists",
        data: {
          ...a,
          status: "published",
          category: discipline,
          location: base,
          bio: bio.join("\n\n"),
          portrait: portrait ? await upload(portrait, `${a.slug}-portrait.jpg`, `Portrait of ${a.name}`) : undefined,
        },
      })
    ).id;
}

let created = 0;
for (const w of works) {
  if (await existing("artworks", w.slug)) continue;
  const artistName = artists.find((a) => a.slug === w.artist)!.name;
  await payload.create({
    collection: "artworks",
    data: {
      slug: w.slug,
      name: w.title,
      originalTitle: w.originalTitle,
      description: w.note,
      artist: artistIds[w.artist],
      category: w.category,
      medium: w.medium,
      size: w.size ?? { unit: "cm" },
      ipStatus: w.ipStatus,
      artStatus: w.sold ? "sold" : "published",
      cmsStatus: "enabled",
      image: await upload(w.image, `${w.slug}.jpg`, `${w.title}, ${w.medium.toLowerCase()}, by ${artistName}`),
    },
  });
  created++;
}

// Home page: only while nothing has been chosen in /admin.
const home = await payload.findGlobal({ slug: "home", depth: 0 });
if (!home.hero && !home.curatorsPick?.length) {
  const ids = async (slugs: string[]) =>
    (await Promise.all(slugs.map((slug) => existing("artworks", slug)))).filter((id) => id !== undefined);
  const [hero] = await ids(["ready-to-be-a-winner"]);
  const curatorsPick = await ids(works.filter((w) => w.curatorPick).map((w) => w.slug));
  await payload.updateGlobal({ slug: "home", data: { hero, curatorsPick } });
}

const { totalDocs } = await payload.count({ collection: "artworks" });
console.log(`Created ${created} works, ${totalDocs} in total.`);
if (totalDocs < works.length) throw new Error("Some works are missing.");
process.exit(0);
