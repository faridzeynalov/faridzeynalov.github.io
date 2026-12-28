import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

/**
 * The site's design, chosen in the admin panel (src/themes). Only adds an empty table: until
 * something is chosen the site keeps its first design. The lock and IF NOT EXISTS are for builds,
 * whose workers can each start this at the same moment.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`SELECT pg_advisory_xact_lock(20261227);`);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "appearance" (
      "id" serial PRIMARY KEY NOT NULL,
      "theme" varchar DEFAULT 'luxury-editorial' NOT NULL,
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE "appearance" CASCADE;`);
}
