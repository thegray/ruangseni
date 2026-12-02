import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_artists_category" ADD VALUE 'Drawing' BEFORE 'Sculpture';
  ALTER TYPE "public"."enum_artists_category" ADD VALUE 'Ceramics' BEFORE 'Mixed media';
  ALTER TYPE "public"."enum_artists_category" ADD VALUE 'Performance';
  ALTER TYPE "public"."enum_artists_category" ADD VALUE 'Digital media';
  ALTER TYPE "public"."enum_artworks_category" ADD VALUE 'Drawing' BEFORE 'Sculpture';
  ALTER TYPE "public"."enum_artworks_category" ADD VALUE 'Ceramics' BEFORE 'Mixed media';
  ALTER TYPE "public"."enum_artworks_category" ADD VALUE 'Performance';
  ALTER TYPE "public"."enum_artworks_category" ADD VALUE 'Digital media';
  ALTER TYPE "public"."enum_users_role" ADD VALUE 'artist';
  ALTER TABLE "artists" ADD COLUMN "user_id" integer;
  ALTER TABLE "artists" ADD COLUMN "application" varchar;
  ALTER TABLE "artists" ADD CONSTRAINT "artists_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "artists_user_idx" ON "artists" USING btree ("user_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "artists" DROP CONSTRAINT "artists_user_id_users_id_fk";
  
  ALTER TABLE "artists" ALTER COLUMN "category" SET DATA TYPE text;
  DROP TYPE "public"."enum_artists_category";
  CREATE TYPE "public"."enum_artists_category" AS ENUM('Painting', 'Sculpture', 'Printmaking', 'Photography', 'Textile', 'Mixed media');
  ALTER TABLE "artists" ALTER COLUMN "category" SET DATA TYPE "public"."enum_artists_category" USING "category"::"public"."enum_artists_category";
  ALTER TABLE "artworks" ALTER COLUMN "category" SET DATA TYPE text;
  DROP TYPE "public"."enum_artworks_category";
  CREATE TYPE "public"."enum_artworks_category" AS ENUM('Painting', 'Sculpture', 'Printmaking', 'Photography', 'Textile', 'Mixed media');
  ALTER TABLE "artworks" ALTER COLUMN "category" SET DATA TYPE "public"."enum_artworks_category" USING "category"::"public"."enum_artworks_category";
  ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE text;
  ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'member'::text;
  DROP TYPE "public"."enum_users_role";
  CREATE TYPE "public"."enum_users_role" AS ENUM('superadmin', 'admin', 'member');
  ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'member'::"public"."enum_users_role";
  ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE "public"."enum_users_role" USING "role"::"public"."enum_users_role";
  DROP INDEX "artists_user_idx";
  ALTER TABLE "artists" DROP COLUMN "user_id";
  ALTER TABLE "artists" DROP COLUMN "application";`)
}
