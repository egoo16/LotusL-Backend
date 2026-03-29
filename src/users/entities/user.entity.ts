import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum UserProvider {
  LOCAL = 'local',
  GOOGLE = 'google',
}

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

@Entity('users')
@Index(['email'])
@Index(['role'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  firstName: string;

  @Column({ length: 100 })
  lastName: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ nullable: true, select: false, length: 255 })
  password: string | null;

  @Column({
    type: 'enum',
    enum: UserProvider,
    default: UserProvider.LOCAL,
  })
  provider: UserProvider;

  @Column({ name: 'providerId', nullable: true, length: 255 })
  providerId: string | null;

  @Column({ name: 'profileImage', nullable: true, length: 500 })
  profileImage: string | null;

  // Perfil extendido
  @Column({ type: 'text', nullable: true })
  bio: string | null;

  @Column({ name: 'birthDate', type: 'date', nullable: true })
  birthDate: Date | null;

  @Column({ type: 'int', nullable: true })
  age: number | null;

  @Column({ name: 'phone', length: 20, nullable: true })
  phone: string | null;

  @Column({ length: 255, nullable: true })
  location: string | null;

  @Column({ name: 'interests', type: 'text', array: true, nullable: true })
  interests: string[];

  // Preferencias de lectura
  @Column({ name: 'favoriteGenres', type: 'text', array: true, nullable: true })
  favoriteGenres: string[];

  @Column({ name: 'preferredLanguage', length: 10, nullable: true, default: 'es' })
  preferredLanguage: string;

  // Redes sociales
  @Column({ name: 'twitterHandle', length: 100, nullable: true })
  twitterHandle: string | null;

  @Column({ name: 'instagramHandle', length: 100, nullable: true })
  instagramHandle: string | null;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole;

  @Column({ name: 'isActive', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt' })
  updatedAt: Date;
}
