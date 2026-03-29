import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('addresses')
@Index(['userId'])
export class Address {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'userId', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ length: 100 })
  label: string; // Casa, Trabajo, Oficina, etc.

  @Column({ type: 'text', name: 'fullAddress' })
  fullAddress: string; // Calle, número, zona y referencias

  @Column({ length: 100 })
  city: string;

  @Column({ length: 20, name: 'postalCode' })
  postalCode: string;

  @Column({ name: 'isDefault', default: false })
  isDefault: boolean;

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt' })
  updatedAt: Date;
}
