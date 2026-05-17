import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('salary')
export class SalaryEntity {
  @PrimaryColumn()
  id: number;

  @PrimaryColumn()
  version: number;

  @PrimaryColumn()
  sto_id: number;

  @Column({ length: 50, nullable: true })
  salary_type: string | null;

  @Column({ type: 'timestamp', nullable: true })
  salary_date: Date | string | null;

  @Column({ nullable: true })
  employee_id: number | null;

  @Column({ nullable: true })
  earned: number | null;

  @Column({ default: false })
  is_deleted: boolean;
}

