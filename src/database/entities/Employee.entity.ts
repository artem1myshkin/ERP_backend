import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('employees')
export class EmployeeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  sto_id: number;

  @Column({ length: 100 })
  full_name: string;

  @Column({ length: 20 })
  position: string;

  @Column({ type: 'date' })
  hire_date: string;

  @Column({ type: 'date', nullable: true })
  termination_date: string | null;

  @Column({ nullable: true })
  image: number | null;
}

