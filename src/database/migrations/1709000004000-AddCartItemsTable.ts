import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey, TableUnique } from 'typeorm';

export class AddCartItemsTable1709000004000 implements MigrationInterface {
  name = 'AddCartItemsTable1709000004000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create cart_items table
    await queryRunner.createTable(
      new Table({
        name: 'cart_items',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'userId',
            type: 'uuid',
          },
          {
            name: 'listingId',
            type: 'uuid',
          },
          {
            name: 'quantity',
            type: 'int',
            default: 1,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    // Create index on userId
    await queryRunner.createIndex(
      'cart_items',
      new TableIndex({
        name: 'IDX_CART_ITEMS_USER_ID',
        columnNames: ['userId'],
      }),
    );

    // Create unique constraint on (userId, listingId)
    await queryRunner.createUniqueConstraint(
      'cart_items',
      new TableUnique({
        name: 'UQ_CART_ITEMS_USER_LISTING',
        columnNames: ['userId', 'listingId'],
      }),
    );

    // Add foreign key to users
    await queryRunner.createForeignKey(
      'cart_items',
      new TableForeignKey({
        name: 'FK_CART_ITEMS_USER',
        columnNames: ['userId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    // Add foreign key to book_listings
    await queryRunner.createForeignKey(
      'cart_items',
      new TableForeignKey({
        name: 'FK_CART_ITEMS_LISTING',
        columnNames: ['listingId'],
        referencedTableName: 'book_listings',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('cart_items', 'FK_CART_ITEMS_LISTING');
    await queryRunner.dropForeignKey('cart_items', 'FK_CART_ITEMS_USER');
    await queryRunner.dropIndex('cart_items', 'UQ_CART_ITEMS_USER_LISTING');
    await queryRunner.dropIndex('cart_items', 'IDX_CART_ITEMS_USER_ID');
    await queryRunner.dropTable('cart_items');
  }
}
