import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_artists_exhibitions_kind" AS ENUM('Solo', 'Group');
  CREATE TYPE "public"."enum_artists_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_artists_category" AS ENUM('Painting', 'Sculpture', 'Printmaking', 'Photography', 'Textile', 'Mixed media');
  CREATE TYPE "public"."enum_artworks_art_status" AS ENUM('draft', 'published', 'sold');
  CREATE TYPE "public"."enum_artworks_cms_status" AS ENUM('enabled', 'disabled');
  CREATE TYPE "public"."enum_artworks_category" AS ENUM('Painting', 'Sculpture', 'Printmaking', 'Photography', 'Textile', 'Mixed media');
  CREATE TYPE "public"."enum_artworks_ip_status" AS ENUM('Recorded', 'In process', 'Public domain');
  CREATE TABLE "artists_awards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"detail" varchar NOT NULL
  );
  
  CREATE TABLE "artists_exhibitions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year" numeric NOT NULL,
  	"title" varchar NOT NULL,
  	"venue" varchar NOT NULL,
  	"kind" "enum_artists_exhibitions_kind" NOT NULL,
  	"note" varchar
  );
  
  CREATE TABLE "artists" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_artists_status" DEFAULT 'draft' NOT NULL,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"category" "enum_artists_category" NOT NULL,
  	"location" varchar NOT NULL,
  	"province" varchar NOT NULL,
  	"contact" varchar,
  	"portrait_id" integer,
  	"born_place" varchar,
  	"born_year" numeric,
  	"education" varchar,
  	"short" varchar,
  	"bio" varchar,
  	"member_since" numeric,
  	"created_by_id" integer,
  	"updated_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "artists_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "artworks" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"art_status" "enum_artworks_art_status" DEFAULT 'draft' NOT NULL,
  	"cms_status" "enum_artworks_cms_status" DEFAULT 'enabled' NOT NULL,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar NOT NULL,
  	"artist_id" integer NOT NULL,
  	"name" varchar NOT NULL,
  	"original_title" varchar,
  	"description" varchar,
  	"category" "enum_artworks_category" NOT NULL,
  	"medium" varchar NOT NULL,
  	"size_w" numeric NOT NULL,
  	"size_h" numeric NOT NULL,
  	"image_id" integer NOT NULL,
  	"ip_status" "enum_artworks_ip_status" DEFAULT 'In process' NOT NULL,
  	"created_by_id" integer,
  	"updated_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "artists_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "artworks_id" integer;
  ALTER TABLE "artists_awards" ADD CONSTRAINT "artists_awards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "artists_exhibitions" ADD CONSTRAINT "artists_exhibitions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "artists" ADD CONSTRAINT "artists_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "artists" ADD CONSTRAINT "artists_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "artists" ADD CONSTRAINT "artists_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "artists_texts" ADD CONSTRAINT "artists_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "artworks" ADD CONSTRAINT "artworks_artist_id_artists_id_fk" FOREIGN KEY ("artist_id") REFERENCES "public"."artists"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "artworks" ADD CONSTRAINT "artworks_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "artworks" ADD CONSTRAINT "artworks_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "artworks" ADD CONSTRAINT "artworks_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "artists_awards_order_idx" ON "artists_awards" USING btree ("_order");
  CREATE INDEX "artists_awards_parent_id_idx" ON "artists_awards" USING btree ("_parent_id");
  CREATE INDEX "artists_exhibitions_order_idx" ON "artists_exhibitions" USING btree ("_order");
  CREATE INDEX "artists_exhibitions_parent_id_idx" ON "artists_exhibitions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "artists_slug_idx" ON "artists" USING btree ("slug");
  CREATE INDEX "artists_portrait_idx" ON "artists" USING btree ("portrait_id");
  CREATE INDEX "artists_created_by_idx" ON "artists" USING btree ("created_by_id");
  CREATE INDEX "artists_updated_by_idx" ON "artists" USING btree ("updated_by_id");
  CREATE INDEX "artists_updated_at_idx" ON "artists" USING btree ("updated_at");
  CREATE INDEX "artists_created_at_idx" ON "artists" USING btree ("created_at");
  CREATE INDEX "artists_texts_order_parent" ON "artists_texts" USING btree ("order","parent_id");
  CREATE UNIQUE INDEX "artworks_slug_idx" ON "artworks" USING btree ("slug");
  CREATE INDEX "artworks_artist_idx" ON "artworks" USING btree ("artist_id");
  CREATE INDEX "artworks_image_idx" ON "artworks" USING btree ("image_id");
  CREATE INDEX "artworks_created_by_idx" ON "artworks" USING btree ("created_by_id");
  CREATE INDEX "artworks_updated_by_idx" ON "artworks" USING btree ("updated_by_id");
  CREATE INDEX "artworks_updated_at_idx" ON "artworks" USING btree ("updated_at");
  CREATE INDEX "artworks_created_at_idx" ON "artworks" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_artists_fk" FOREIGN KEY ("artists_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_artworks_fk" FOREIGN KEY ("artworks_id") REFERENCES "public"."artworks"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_artists_id_idx" ON "payload_locked_documents_rels" USING btree ("artists_id");
  CREATE INDEX "payload_locked_documents_rels_artworks_id_idx" ON "payload_locked_documents_rels" USING btree ("artworks_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "artists_awards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "artists_exhibitions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "artists" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "artists_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "artworks" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "artists_awards" CASCADE;
  DROP TABLE "artists_exhibitions" CASCADE;
  DROP TABLE "artists" CASCADE;
  DROP TABLE "artists_texts" CASCADE;
  DROP TABLE "artworks" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_artists_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_artworks_fk";
  
  DROP INDEX "payload_locked_documents_rels_artists_id_idx";
  DROP INDEX "payload_locked_documents_rels_artworks_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "artists_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "artworks_id";
  DROP TYPE "public"."enum_artists_exhibitions_kind";
  DROP TYPE "public"."enum_artists_status";
  DROP TYPE "public"."enum_artists_category";
  DROP TYPE "public"."enum_artworks_art_status";
  DROP TYPE "public"."enum_artworks_cms_status";
  DROP TYPE "public"."enum_artworks_category";
  DROP TYPE "public"."enum_artworks_ip_status";`)
}
