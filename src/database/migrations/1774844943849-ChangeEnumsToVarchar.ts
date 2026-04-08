import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeEnumsToVarchar1774844943849 implements MigrationInterface {
    name = 'ChangeEnumsToVarchar1774844943849'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "book_listings" DROP COLUMN "condition"`);
        await queryRunner.query(`DROP TYPE "public"."book_listings_condition_enum"`);
        await queryRunner.query(`ALTER TABLE "book_listings" ADD "condition" character varying(10) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "book_listings" DROP COLUMN "physicalState"`);
        await queryRunner.query(`DROP TYPE "public"."book_listings_physicalstate_enum"`);
        await queryRunner.query(`ALTER TABLE "book_listings" ADD "physicalState" character varying(20)`);
        await queryRunner.query(`DROP INDEX "public"."IDX_08689b3f14d583ebd3f96247d2"`);
        await queryRunner.query(`ALTER TABLE "book_listings" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."book_listings_status_enum"`);
        await queryRunner.query(`ALTER TABLE "book_listings" ADD "status" character varying(20) NOT NULL DEFAULT 'DRAFT'`);
        await queryRunner.query(`ALTER TABLE "books" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."books_status_enum"`);
        await queryRunner.query(`ALTER TABLE "books" ADD "status" character varying(20) NOT NULL DEFAULT 'DRAFT'`);
        await queryRunner.query(`CREATE INDEX "IDX_08689b3f14d583ebd3f96247d2" ON "book_listings" ("status") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_08689b3f14d583ebd3f96247d2"`);
        await queryRunner.query(`ALTER TABLE "books" DROP COLUMN "status"`);
        await queryRunner.query(`CREATE TYPE "public"."books_status_enum" AS ENUM('DRAFT', 'PUBLISHED', 'HIDDEN', 'ARCHIVED')`);
        await queryRunner.query(`ALTER TABLE "books" ADD "status" "public"."books_status_enum" NOT NULL DEFAULT 'DRAFT'`);
        await queryRunner.query(`ALTER TABLE "book_listings" DROP COLUMN "status"`);
        await queryRunner.query(`CREATE TYPE "public"."book_listings_status_enum" AS ENUM('DRAFT', 'PUBLISHED', 'SOLD_OUT', 'ARCHIVED', 'PENDING_APPROVAL')`);
        await queryRunner.query(`ALTER TABLE "book_listings" ADD "status" "public"."book_listings_status_enum" NOT NULL DEFAULT 'DRAFT'`);
        await queryRunner.query(`CREATE INDEX "IDX_08689b3f14d583ebd3f96247d2" ON "book_listings" ("status") `);
        await queryRunner.query(`ALTER TABLE "book_listings" DROP COLUMN "physicalState"`);
        await queryRunner.query(`CREATE TYPE "public"."book_listings_physicalstate_enum" AS ENUM('LIKE_NEW', 'VERY_GOOD', 'GOOD', 'ACCEPTABLE')`);
        await queryRunner.query(`ALTER TABLE "book_listings" ADD "physicalState" "public"."book_listings_physicalstate_enum"`);
        await queryRunner.query(`ALTER TABLE "book_listings" DROP COLUMN "condition"`);
        await queryRunner.query(`CREATE TYPE "public"."book_listings_condition_enum" AS ENUM('NEW', 'USED')`);
        await queryRunner.query(`ALTER TABLE "book_listings" ADD "condition" "public"."book_listings_condition_enum" NOT NULL`);
    }

}
