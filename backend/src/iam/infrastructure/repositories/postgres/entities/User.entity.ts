import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryColumn('varchar', { length: 255 })
  id: string;

  @Column('varchar', { length: 255, unique: true })
  @Index()
  email: string;

  @Column('varchar', { length: 255 })
  username: string;

  @Column('varchar', { length: 255, nullable: true })
  firstName: string;

  @Column('varchar', { length: 255, nullable: true })
  lastName: string;

  @Column('simple-array')
  roles: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
