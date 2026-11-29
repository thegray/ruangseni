import type { CollectionConfig } from "payload";
import { adminOnly } from "./access";

const images = ["image/jpeg", "image/png", "image/webp"];

/** Artworks and portraits. Stored in the public R2 bucket: anyone can see these files. */
export const Media: CollectionConfig = {
  slug: "media",
  access: { create: adminOnly, read: () => true, update: adminOnly, delete: adminOnly },
  fields: [{ name: "alt", type: "text", required: true }],
  // No imageSizes: next/image does the resizing. The type list makes Payload check the real file contents.
  upload: { mimeTypes: images },
};

/** Registration photos and documents. Stored in the private R2 bucket: admins only, served through the app. */
export const PrivateFiles: CollectionConfig = {
  slug: "private-files",
  access: { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [{ name: "note", type: "text" }],
  upload: { mimeTypes: [...images, "application/pdf"] },
};
