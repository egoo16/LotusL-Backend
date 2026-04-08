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
    console.log('🔄 Reverting last migration...');
    
    if (process.argv.includes('--fresh')) {
      console.log('⚠️  Fresh mode: dropping all tables and re-running migrations');
      await dataSource.dropDatabase();
      console.log('📦 Database dropped');
    }
    
    await dataSource.undoLastMigration();
    console.log('✅ Migration reverted successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Revert failed:', error);
    process.exit(1);
  });
