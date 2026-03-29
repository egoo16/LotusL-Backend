import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class AddAddressesTable1709000001000 implements MigrationInterface {
  name = 'AddAddressesTable1709000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create addresses table
    await queryRunner.createTable(
      new Table({
        name: 'addresses',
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
            name: 'label',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'fullAddress',
            type: 'text',
          },
          {
            name: 'city',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'postalCode',
            type: 'varchar',
            length: '20',
          },
          {
            name: 'isDefault',
            type: 'boolean',
            default: false,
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

    // Create index on userId
    await queryRunner.createIndex(
      'addresses',
      new TableIndex({
        name: 'IDX_ADDRESSES_USER_ID',
        columnNames: ['userId'],
      }),
    );

    // Add foreign key to users
    await queryRunner.createForeignKey(
      'addresses',
      new TableForeignKey({
        name: 'FK_ADDRESSES_USER',
        columnNames: ['userId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('addresses', 'FK_ADDRESSES_USER');
    await queryRunner.dropIndex('addresses', 'IDX_ADDRESSES_USER_ID');
    await queryRunner.dropTable('addresses');
  }
}
