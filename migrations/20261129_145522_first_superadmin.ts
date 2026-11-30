import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Only a superadmin can grant superadmin, so the first admin account becomes one.
// Separate from the previous migration: Postgres cannot use a new enum value in the transaction that adds it.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "users" SET "role" = 'superadmin'
   WHERE "id" = (SELECT min("id") FROM "users" WHERE "role" = 'admin')
   AND NOT EXISTS (SELECT 1 FROM "users" WHERE "role" = 'superadmin');`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`UPDATE "users" SET "role" = 'admin' WHERE "role" = 'superadmin';`)
}
