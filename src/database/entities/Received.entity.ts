import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('received')
export class ReceivedEntity {
  @PrimaryColumn()
  id: number;

  @PrimaryColumn()
  version: number;

  @PrimaryColumn()
  sto_id: number;

  @Column({ type: 'timestamp', nullable: true })
  date: Date | string | null;

  @Column({ nullable: true })
  amount: number | null;

  @Column()
  employee_id: number;

  @Column({ length: 50, nullable: true })
  info: string | null;

  @Column({ length: 20, nullable: true })
  type: string | null;

  @Column({ default: false })
  is_deleted: boolean;
}

