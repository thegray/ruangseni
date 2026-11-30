import type { CollectionBeforeOperationHook, CollectionConfig } from "payload";
import { adminOnly, isSuperAdmin, superAdminOnly } from "./access";

const images = ["image/jpeg", "image/png", "image/webp"];

// Cropping rewrites the original file, so only superadmins may. Scripts have no user and are allowed.
const lockImageEdits: CollectionBeforeOperationHook = ({ args, req }) => {
  if (!req.user || isSuperAdmin(req.user)) return args;
  delete req.query?.uploadEdits;
  const { data } = args as { data?: { focalX?: number; focalY?: number } };
  delete data?.focalX;
  delete data?.focalY;
  return args;
};

/** Artworks and portraits. Stored in the public R2 bucket: anyone can see these files. */
export const Media: CollectionConfig = {
  slug: "media",
  admin: { components: { edit: { Upload: "/components/admin-media-upload#MediaUpload" } } },
  hooks: { beforeOperation: [lockImageEdits] },
  access: { create: adminOnly, read: () => true, update: adminOnly, delete: adminOnly },
  fields: [{ name: "alt", type: "text", required: true }],
  upload: {
    // The type list makes Payload check the real file contents.
    mimeTypes: images,
    // Smaller copies made on upload; the browser picks one (see MediaImage). Widths above the original's are skipped.
    imageSizes: Object.entries({ small: 480, medium: 800, large: 1200, xlarge: 1600 }).map(([name, width]) => ({
      name,
      width,
      formatOptions: { format: "webp", options: { quality: 80 } },
    })),
  },
};

/** Registration photos and documents. Stored in the private R2 bucket: superadmins only, served through the app. */
export const PrivateFiles: CollectionConfig = {
  slug: "private-files",
  access: { create: superAdminOnly, read: superAdminOnly, update: superAdminOnly, delete: superAdminOnly },
  fields: [{ name: "note", type: "text" }],
  upload: {
    mimeTypes: [...images, "application/pdf"],
    // Personal data: no browser or CDN may keep a copy.
    modifyResponseHeaders: ({ headers }) => {
      headers.set("Cache-Control", "private, no-store");
      return headers;
    },
  },
};
