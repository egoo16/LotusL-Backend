import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { Condition, PhysicalState, ListingStatus } from './enums';
export { ListingStatus };
import { Book } from './book.entity';
import { Image } from './image.entity';

@Entity('book_listings')
@Index(['bookId'])
@Index(['status'])
export class BookListing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'bookId', type: 'uuid' })
  bookId: string;

  @ManyToOne(() => Book, (book) => book.listings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bookId' })
  book: Book;

  @Column({ length: 100, nullable: true })
  edition: string | null;

  @Column({
    type: 'varchar',
    length: 10,
  })
  condition: Condition;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ default: 1 })
  stock: number;

  // Keep coverImage as string for backwards compatibility
  // This can be deprecated in favor of images relation
  @Column({ name: 'coverImage', length: 500, nullable: true })
  coverImage: string | null;

  // Images relation for the new image table
  @OneToMany(() => Image, (image) => image.listing)
  images: Image[];

  @Column({ type: 'text', nullable: true })
  observations: string | null;

  @Column({
    name: 'physicalState',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  physicalState: PhysicalState | null;

  @Column({ name: 'sellerName', length: 255 })
  sellerName: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: ListingStatus.DRAFT,
  })
  status: ListingStatus;

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt' })
  updatedAt: Date;
}
