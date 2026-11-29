import { postgresAdapter } from "@payloadcms/db-postgres";
import { s3Storage } from "@payloadcms/storage-s3";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";
import { fileURLToPath } from "url";
import { Media, PrivateFiles } from "./collections/media";
import { Users } from "./collections/users";

// sharp keeps files open in its cache, so on Windows Payload cannot rewrite or delete the upload it just cropped.
sharp.cache(false);

const dirname = path.dirname(fileURLToPath(import.meta.url));

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. See .env.example.`);
  return value;
}

const r2 = {
  // Browsers upload straight to R2 with a short-lived signed link, so Vercel's body limit does not apply.
  clientUploads: true,
  config: {
    region: "auto",
    endpoint: env("R2_ENDPOINT"),
    credentials: { accessKeyId: env("R2_ACCESS_KEY_ID"), secretAccessKey: env("R2_SECRET_ACCESS_KEY") },
    forcePathStyle: true,
    // Otherwise the SDK signs the checksum of an empty body into upload links and R2 rejects the file.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  },
} as const;

const publicUrl = env("R2_PUBLIC_URL").replace(/\/+$/, "");

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: dirname },
  },
  collections: [Users, Media, PrivateFiles],
  secret: env("PAYLOAD_SECRET"),
  db: postgresAdapter({
    pool: { connectionString: env("DATABASE_URL") },
    // Schema changes in production go through migrations (bun run payload migrate), never automatic push.
    migrationDir: path.resolve(dirname, "migrations"),
  }),
  plugins: [
    s3Storage({
      ...r2,
      bucket: env("R2_PUBLIC_BUCKET"),
      collections: {
        media: {
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) =>
            [publicUrl, ...(prefix ? prefix.split("/") : []), filename]
              .map((part, i) => (i === 0 ? part : encodeURIComponent(part)))
              .join("/"),
        },
      },
    }),
    s3Storage({
      ...r2,
      bucket: env("R2_PRIVATE_BUCKET"),
      collections: { "private-files": true },
    }),
  ],
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  sharp,
  upload: { limits: { fileSize: 25 * 1024 * 1024 } },
});
