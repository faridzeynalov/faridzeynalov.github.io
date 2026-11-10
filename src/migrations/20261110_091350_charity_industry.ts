import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_projects_industry" ADD VALUE 'charity';
  ALTER TABLE "profile" ADD COLUMN "industry_names_charity_az" varchar;
  ALTER TABLE "profile" ADD COLUMN "industry_names_charity_en" varchar;
  ALTER TABLE "profile" ADD COLUMN "industry_names_charity_ru" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" ALTER COLUMN "industry" SET DATA TYPE text;
  DROP TYPE "public"."enum_projects_industry";
  CREATE TYPE "public"."enum_projects_industry" AS ENUM('hospitality', 'real-estate', 'healthcare', 'e-commerce', 'corporate', 'education');
  ALTER TABLE "projects" ALTER COLUMN "industry" SET DATA TYPE "public"."enum_projects_industry" USING "industry"::"public"."enum_projects_industry";
  ALTER TABLE "profile" DROP COLUMN "industry_names_charity_az";
  ALTER TABLE "profile" DROP COLUMN "industry_names_charity_en";
  ALTER TABLE "profile" DROP COLUMN "industry_names_charity_ru";`)
}
