import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || '',
  database: process.env.DATABASE_NAME || 'lotusl',
  entities: [__dirname + '/../src/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../src/database/migrations/*{.ts,.js}'],
  synchronize: false,
});

dataSource
  .initialize()
  .then(async () => {
    const migrations = await dataSource.runMigrations();
    console.log('📋 Migration status:');
    console.log(migrations.length > 0 ? `${migrations.length} migration(s) run` : 'All migrations up to date');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Failed to show migration status:', error);
    process.exit(1);
  });
