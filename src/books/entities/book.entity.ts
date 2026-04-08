import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { BookStatus } from './enums';
export { BookStatus };
import { BookListing } from './book-listing.entity';
import { Category } from './category.entity';

@Entity('books')
@Index(['isbn'])
@Index(['category'])
@Index(['author'])
export class Book {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  title: string;

  @Column({ length: 255 })
  author: string;

  @Column({ length: 20, nullable: true })
  isbn: string | null;

  @Column({ length: 255, nullable: true })
  publisher: string | null;

  // Keep category as string for simple filtering (backwards compatibility)
  // In the future, can migrate to only use the categories relation
  @Column({ length: 100, nullable: true })
  category: string | null;

  @Column({ length: 20, nullable: true, default: 'es' })
  language: string | null;

  @Column({ type: 'int', nullable: true })
  year: number | null;

  @Column({ type: 'int', nullable: true })
  pages: number | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'coverImage', length: 500, nullable: true })
  coverImage: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: BookStatus.DRAFT,
  })
  status: BookStatus;

  // Many-to-Many relation with Categories
  @ManyToMany(() => Category, (category) => category.books)
  @JoinTable({
    name: 'book_categories',
    joinColumn: { name: 'bookId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'categoryId', referencedColumnName: 'id' },
  })
  categories: Category[];

  @OneToMany(() => BookListing, (listing) => listing.book)
  listings: BookListing[];

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt' })
  updatedAt: Date;
}
