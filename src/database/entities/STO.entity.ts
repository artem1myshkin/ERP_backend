import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('sto')
export class STOEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 100, nullable: true })
  contacts: string;

  @Column({ length: 20, nullable: true })
  INN: string;

  @Column({ length: 20, nullable: true })
  OGRNIP: string;

  @Column({ length: 10, nullable: true })
  post_index: string;

  @Column({ length: 255, nullable: true })
  address: string;

  @Column({ length: 100, nullable: true })
  website: string;

  @Column({ length: 50 })
  db_name: string;

  @Column({ type: 'date', nullable: true })
  sub_date: string | null;

  @Column({ nullable: true })
  logo_id: number | null;

  @Column({ default: 0 })
  hour_price: number;

  @Column({ default: 0 })
  paint_k: number;

  @Column({ default: 0 })
  repair_k: number;
}

