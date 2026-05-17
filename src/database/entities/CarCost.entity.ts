import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('car_costs')
export class CarCostEntity {
  @PrimaryColumn()
  id: number;

  @PrimaryColumn()
  version: number;

  @PrimaryColumn()
  sto_id: number;

  @Column({ length: 30, nullable: true })
  expense_type: string | null;

  @Column({ length: 30, nullable: true })
  category: string | null;

  @Column({ length: 100, nullable: true })
  info: string | null;

  @Column({ nullable: true })
  cost: number | null;

  @Column()
  car_id: number;

  @Column({ type: 'date', nullable: true })
  payment_date: string | null;

  @Column({ type: 'date', nullable: true })
  receipt_date: string | null;

  @Column({ type: 'timestamp', nullable: true })
  timestamp: Date | string | null;

  @Column({ default: false })
  is_deleted: boolean;
}

