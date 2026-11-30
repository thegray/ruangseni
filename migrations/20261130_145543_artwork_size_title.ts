import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_artworks_size_unit" AS ENUM('mm', 'cm', 'm', 'in', 'ft');
  ALTER TABLE "artworks" ALTER COLUMN "size_w" DROP NOT NULL;
  ALTER TABLE "artworks" ALTER COLUMN "size_h" DROP NOT NULL;
  ALTER TABLE "artworks" ADD COLUMN "size_unit" "enum_artworks_size_unit" DEFAULT 'cm' NOT NULL;
  ALTER TABLE "artworks" ADD COLUMN "display_title" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "artworks" ALTER COLUMN "size_w" SET NOT NULL;
  ALTER TABLE "artworks" ALTER COLUMN "size_h" SET NOT NULL;
  ALTER TABLE "artworks" DROP COLUMN "size_unit";
  ALTER TABLE "artworks" DROP COLUMN "display_title";
  DROP TYPE "public"."enum_artworks_size_unit";`)
}
