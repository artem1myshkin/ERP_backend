import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('schedule')
export class ScheduleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  sto_id: number;

  @Column()
  employee_id: number;

  @Column({ nullable: true })
  work_hour_1: number | null;

  @Column({ nullable: true })
  work_hour_2: number | null;

  @Column({ nullable: true })
  work_hour_3: number | null;

  @Column({ nullable: true })
  work_hour_4: number | null;

  @Column({ nullable: true })
  work_hour_5: number | null;

  @Column({ nullable: true })
  work_hour_6: number | null;

  @Column({ nullable: true })
  work_hour_7: number | null;

  @Column({ nullable: true })
  work_hour_8: number | null;

  @Column({ type: 'date' })
  work_date: string;
}

