// Makes the resized copies for images already in the media collection. Run after changing imageSizes.
// The original keeps its file name and URL.
//   bun run payload run scripts/resize-media.ts
import config from "@payload-config";
import { getPayload } from "payload";

const payload = await getPayload({ config });
const { docs } = await payload.find({ collection: "media", pagination: false, sort: "id" });
const only = process.env.MEDIA_ID;

for (const m of docs) {
  if (only && String(m.id) !== only) continue;
  const res = await fetch(m.url!);
  const data = Buffer.from(await res.arrayBuffer());
  // Never replace a file with a partial download or an error page.
  if (!res.ok || data.length !== m.filesize) throw new Error(`Could not download ${m.filename}: ${res.status}`);
  const saved = await payload.update({
    collection: "media",
    id: m.id,
    data: {},
    file: { data, mimetype: m.mimeType!, name: m.filename!, size: data.length },
    overwriteExistingFiles: true,
  });
  if (saved.url !== m.url) throw new Error(`URL changed: ${m.url} -> ${saved.url}`);
  const widths = Object.values(saved.sizes ?? {}).flatMap((s) => s?.width ?? []);
  console.log(m.filename, m.width, "->", widths.join(", ") || "no copies needed");
}
process.exit(0);
