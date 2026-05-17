import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('cars')
export class CarEntity {
  @PrimaryColumn()
  id: number;

  @PrimaryColumn()
  version: number;

  @PrimaryColumn()
  sto_id: number;

  @Column({ length: 50 })
  user_login: string;

  @Column({ length: 30, nullable: true })
  car_number: string | null;

  @Column({ length: 40, nullable: true })
  name: string | null;

  @Column({ length: 150, nullable: true })
  client_name: string | null;

  @Column({ length: 40, nullable: true })
  full_name: string | null;

  @Column({ length: 20, nullable: true })
  contacts: string | null;

  @Column({ length: 10, nullable: true })
  priem: string | null;

  @Column({ type: 'date', nullable: true })
  in_plan: string | null;

  @Column({ type: 'date', nullable: true })
  in_fact: string | null;

  @Column({ type: 'date', nullable: true })
  out_plan: string | null;

  @Column({ type: 'date', nullable: true })
  out_fact: string | null;

  @Column({ nullable: true })
  price: number | null;

  @Column({ nullable: true })
  paint: number | null;

  @Column({ nullable: true })
  prepayment: number | null;

  @Column({ length: 255, nullable: true })
  info: string | null;

  @Column({ length: 10, nullable: true })
  pay_type: string | null;

  @Column({ length: 10, nullable: true, default: 'безнал' })
  prepayment_paytipe: string | null;

  @Column({ type: 'boolean', nullable: true, default: true })
  detail: boolean | null;

  @Column({ default: false })
  is_deleted: boolean;
}

