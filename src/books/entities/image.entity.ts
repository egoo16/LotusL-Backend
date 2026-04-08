import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BookListing } from './book-listing.entity';

export enum ImageType {
  COVER = 'COVER',      // Portada principal
  GALLERY = 'GALLERY',  // Imagen adicional de galería
}

@Entity('images')
export class Image {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'listingId', type: 'uuid' })
  listingId: string;

  @ManyToOne(() => BookListing, (listing) => listing.images, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'listingId' })
  listing: BookListing;

  @Column({ length: 500 })
  url: string;

  @Column({ length: 255, nullable: true })
  filename: string | null;

  @Column({
    type: 'enum',
    enum: ImageType,
    default: ImageType.GALLERY,
  })
  type: ImageType;

  @Column({ name: 'displayOrder', default: 0 })
  displayOrder: number;

  @Column({ type: 'int', nullable: true })
  size: number | null; // bytes

  @Column({ length: 100, nullable: true })
  mimeType: string | null;

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt' })
  updatedAt: Date;
}
