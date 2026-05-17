import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('salary_cars')
export class SalaryCarEntity {
  @PrimaryColumn()
  id: number;

  @PrimaryColumn()
  version: number;

  @PrimaryColumn()
  sto_id: number;

  @Column({ length: 50, nullable: true })
  salary_type: string | null;

  @Column()
  car_id: number;

  @Column({ type: 'timestamp', nullable: true })
  salary_date: Date | string | null;

  @Column({ nullable: true })
  employee_id: number | null;

  @Column({ nullable: true })
  earned: number | null;

  @Column({ default: false })
  is_deleted: boolean;
}

