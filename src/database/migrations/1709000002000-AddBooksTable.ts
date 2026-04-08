import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class AddBooksTable1709000002000 implements MigrationInterface {
  name = 'AddBooksTable1709000002000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum types
    await queryRunner.query(`
      CREATE TYPE "book_status_enum" AS ENUM ('DRAFT', 'PUBLISHED', 'HIDDEN', 'ARCHIVED')
    `);

    // Create books table
    await queryRunner.createTable(
      new Table({
        name: 'books',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'title',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'author',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'isbn',
            type: 'varchar',
            length: '20',
            isNullable: true,
          },
          {
            name: 'publisher',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'category',
            type: 'varchar',
            length: '100',
            isNullable: true,
          },
          {
            name: 'language',
            type: 'varchar',
            length: '20',
            isNullable: true,
            default: "'es'",
          },
          {
            name: 'year',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'pages',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'coverImage',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'book_status_enum',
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

    // Create indexes on isbn, category, author
    await queryRunner.createIndex(
      'books',
      new TableIndex({
        name: 'IDX_BOOKS_ISBN',
        columnNames: ['isbn'],
      }),
    );

    await queryRunner.createIndex(
      'books',
      new TableIndex({
        name: 'IDX_BOOKS_CATEGORY',
        columnNames: ['category'],
      }),
    );

    await queryRunner.createIndex(
      'books',
      new TableIndex({
        name: 'IDX_BOOKS_AUTHOR',
        columnNames: ['author'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('books', 'IDX_BOOKS_AUTHOR');
    await queryRunner.dropIndex('books', 'IDX_BOOKS_CATEGORY');
    await queryRunner.dropIndex('books', 'IDX_BOOKS_ISBN');
    await queryRunner.dropTable('books');
    await queryRunner.query('DROP TYPE "book_status_enum"');
  }
}
