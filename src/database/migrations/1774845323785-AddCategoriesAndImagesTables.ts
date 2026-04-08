import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCategoriesAndImagesTables1774845323785 implements MigrationInterface {
    name = 'AddCategoriesAndImagesTables1774845323785'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "categories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "slug" character varying(100) NOT NULL, "description" text, "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_8b0be371d28245da6e4f4b61878" UNIQUE ("name"), CONSTRAINT "UQ_420d9f679d41281f282f5bc7d09" UNIQUE ("slug"), CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."images_type_enum" AS ENUM('COVER', 'GALLERY')`);
        await queryRunner.query(`CREATE TABLE "images" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "listingId" uuid NOT NULL, "url" character varying(500) NOT NULL, "filename" character varying(255), "type" "public"."images_type_enum" NOT NULL DEFAULT 'GALLERY', "displayOrder" integer NOT NULL DEFAULT '0', "size" integer, "mimeType" character varying(100), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_1fe148074c6a1a91b63cb9ee3c9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "book_categories" ("bookId" uuid NOT NULL, "categoryId" uuid NOT NULL, CONSTRAINT "PK_497881108e5c8f27e9228233207" PRIMARY KEY ("bookId", "categoryId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_11a8804bb7f4ae35b4a5a118b1" ON "book_categories" ("bookId") `);
        await queryRunner.query(`CREATE INDEX "IDX_fcdf094e1e43afe76a6c95138c" ON "book_categories" ("categoryId") `);
        await queryRunner.query(`ALTER TABLE "book_listings" DROP COLUMN "images"`);
        await queryRunner.query(`ALTER TABLE "images" ADD CONSTRAINT "FK_92fd745f3f8bbac726982d9deac" FOREIGN KEY ("listingId") REFERENCES "book_listings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "book_categories" ADD CONSTRAINT "FK_11a8804bb7f4ae35b4a5a118b1b" FOREIGN KEY ("bookId") REFERENCES "books"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "book_categories" ADD CONSTRAINT "FK_fcdf094e1e43afe76a6c95138c9" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "book_categories" DROP CONSTRAINT "FK_fcdf094e1e43afe76a6c95138c9"`);
        await queryRunner.query(`ALTER TABLE "book_categories" DROP CONSTRAINT "FK_11a8804bb7f4ae35b4a5a118b1b"`);
        await queryRunner.query(`ALTER TABLE "images" DROP CONSTRAINT "FK_92fd745f3f8bbac726982d9deac"`);
        await queryRunner.query(`ALTER TABLE "book_listings" ADD "images" text array`);
        await queryRunner.query(`DROP INDEX "public"."IDX_fcdf094e1e43afe76a6c95138c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_11a8804bb7f4ae35b4a5a118b1"`);
        await queryRunner.query(`DROP TABLE "book_categories"`);
        await queryRunner.query(`DROP TABLE "images"`);
        await queryRunner.query(`DROP TYPE "public"."images_type_enum"`);
        await queryRunner.query(`DROP TABLE "categories"`);
    }

}
