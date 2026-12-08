import { postgresAdapter } from "@payloadcms/db-postgres";
import { s3Storage } from "@payloadcms/storage-s3";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";
import { fileURLToPath } from "url";
import { Artists } from "./collections/artists";
import { Artworks } from "./collections/artworks";
import { Home } from "./collections/home";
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

// Each bucket has its own token, so a leaked public token cannot open private files.
const r2 = (accessKeyId: string, secretAccessKey: string) => ({
  // Browsers upload straight to R2 with a short-lived signed link, so Vercel's body limit does not apply.
  clientUploads: true,
  config: {
    region: "auto",
    endpoint: env("R2_ENDPOINT"),
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: true,
    // Otherwise the SDK signs the checksum of an empty body into upload links and R2 rejects the file.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  },
}) as const;

const publicUrl = env("R2_PUBLIC_URL").replace(/\/+$/, "");

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: dirname },
    components: { providers: ["/components/dev-env-bar#DevEnvAdminBar"] },
  },
  collections: [Artists, Artworks, Media, PrivateFiles, Users],
  globals: [Home],
  secret: env("PAYLOAD_SECRET"),
  db: postgresAdapter({
    pool: { connectionString: env("DATABASE_URL") },
    // Production schema changes are applied by hand: run the SQL of each new migration (see scripts/prod-sql.ts), never automatic push.
    migrationDir: path.resolve(dirname, "migrations"),
  }),
  plugins: [
    s3Storage({
      ...r2(env("R2_ACCESS_KEY_ID"), env("R2_SECRET_ACCESS_KEY")),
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
      ...r2(env("R2_PRIVATE_ACCESS_KEY_ID"), env("R2_PRIVATE_SECRET_ACCESS_KEY")),
      bucket: env("R2_PRIVATE_BUCKET"),
      collections: { "private-files": true },
    }),
  ],
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  sharp,
  upload: { limits: { fileSize: 25 * 1024 * 1024 } },
});
