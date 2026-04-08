import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class AddBookListingsTable1709000003000 implements MigrationInterface {
  name = 'AddBookListingsTable1709000003000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum types
    await queryRunner.query(`
      CREATE TYPE "condition_enum" AS ENUM ('NEW', 'USED')
    `);

    await queryRunner.query(`
      CREATE TYPE "physical_state_enum" AS ENUM ('LIKE_NEW', 'VERY_GOOD', 'GOOD', 'ACCEPTABLE')
    `);

    await queryRunner.query(`
      CREATE TYPE "listing_status_enum" AS ENUM ('DRAFT', 'PUBLISHED', 'SOLD_OUT', 'ARCHIVED', 'PENDING_APPROVAL')
    `);

    // Create book_listings table
    await queryRunner.createTable(
      new Table({
        name: 'book_listings',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'bookId',
            type: 'uuid',
          },
          {
            name: 'edition',
            type: 'varchar',
            length: '100',
            isNullable: true,
          },
          {
            name: 'condition',
            type: 'condition_enum',
          },
          {
            name: 'price',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'stock',
            type: 'int',
            default: 1,
          },
          {
            name: 'coverImage',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'observations',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'physicalState',
            type: 'physical_state_enum',
            isNullable: true,
          },
          {
            name: 'sellerName',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'status',
            type: 'listing_status_enum',
            default: "'DRAFT'",
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    // Create indexes on bookId and status
    await queryRunner.createIndex(
      'book_listings',
      new TableIndex({
        name: 'IDX_BOOK_LISTINGS_BOOK_ID',
        columnNames: ['bookId'],
      }),
    );

    await queryRunner.createIndex(
      'book_listings',
      new TableIndex({
        name: 'IDX_BOOK_LISTINGS_STATUS',
        columnNames: ['status'],
      }),
    );

    // Add foreign key to books
    await queryRunner.createForeignKey(
      'book_listings',
      new TableForeignKey({
        name: 'FK_BOOK_LISTINGS_BOOK',
        columnNames: ['bookId'],
        referencedTableName: 'books',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('book_listings', 'FK_BOOK_LISTINGS_BOOK');
    await queryRunner.dropIndex('book_listings', 'IDX_BOOK_LISTINGS_STATUS');
    await queryRunner.dropIndex('book_listings', 'IDX_BOOK_LISTINGS_BOOK_ID');
    await queryRunner.dropTable('book_listings');
    await queryRunner.query('DROP TYPE "listing_status_enum"');
    await queryRunner.query('DROP TYPE "physical_state_enum"');
    await queryRunner.query('DROP TYPE "condition_enum"');
  }
}
