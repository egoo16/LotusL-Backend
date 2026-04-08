import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { BookListing } from './book-listing.entity';

@Entity('cart_items')
@Index(['userId'])
@Unique(['userId', 'listingId'])
export class CartItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'userId', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ name: 'listingId', type: 'uuid' })
  listingId: string;

  @ManyToOne(() => BookListing, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'listingId' })
  listing: BookListing;

  @Column({ default: 1 })
  quantity: number;

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;
}
