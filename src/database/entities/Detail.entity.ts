import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('details')
export class DetailEntity {
  @PrimaryColumn()
  id: number;

  @PrimaryColumn()
  version: number;

  @PrimaryColumn()
  sto_id: number;

  @Column({ length: 50 })
  user_login: string;

  @Column()
  car_id: number;

  @Column({ length: 40, nullable: true })
  name: string | null;

  @Column({ nullable: true })
  price: number | null;

  @Column({ nullable: true })
  cost_client: number | null;

  @Column({ type: 'date', nullable: true })
  p_date: string | null;

  @Column({ type: 'date', nullable: true })
  in_p: string | null;

  @Column({ type: 'date', nullable: true })
  in_f: string | null;

  @Column({ default: false })
  is_deleted: boolean;
}

