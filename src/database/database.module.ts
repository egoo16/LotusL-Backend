import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from '../users/entities/user.entity';
import { Address } from '../addresses/entities/address.entity';
import { Book, BookListing, CartItem, Category, Image } from '../books/entities';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DATABASE_HOST', 'localhost'),
        port: configService.get<number>('DATABASE_PORT', 5432),
        username: configService.get('DATABASE_USER', 'postgres'),
        password: configService.get('DATABASE_PASSWORD', ''),
        database: configService.get('DATABASE_NAME', 'lotusl'),
        // Cargar entities explícitamente (más confiable que glob con ts-node-dev)
        entities: [User, Address, Book, BookListing, CartItem, Category, Image],
        // Las migraciones se corren manualmente con npm run migration:run
        migrationsRun: false,
        synchronize: false,
        keepConnectionAlive: true,
        logging: configService.get('NODE_ENV') === 'development',
      }),
    }),
  ],
})
export class DatabaseModule {}
