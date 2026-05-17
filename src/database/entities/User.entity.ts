import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  login: string;

  @Column({ length: 255 })
  password: string;

  @Column()
  role: number;

  @Column({ length: 100 })
  name: string;

  @Column()
  sto_id: number;
}

