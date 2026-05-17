import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('work_details')
export class WorkDetailEntity {
  @PrimaryColumn()
  id: number;

  @PrimaryColumn()
  version: number;

  @PrimaryColumn()
  sto_id: number;

  @Column()
  car_id: number;

  @Column({ length: 40, nullable: true })
  name: string | null;

  @Column({ nullable: true })
  repair_work: number | null;

  @Column({ nullable: true })
  paint_work: number | null;

  @Column({ nullable: true })
  total_cost: number | null;

  @Column({ length: 40, nullable: true })
  work_type: string | null;

  @Column({ nullable: true })
  repair_hours: number | null;

  @Column({ nullable: true })
  installation_hours: number | null;

  @Column({ name: 'RS_hours', nullable: true })
  RS_hours: number | null;

  @Column({ nullable: true })
  paint_hours: number | null;

  @Column({ default: false })
  is_changed: boolean;

  @Column({ type: 'boolean', nullable: true })
  is_deleted: boolean | null;
}

