import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('cash_transactions')
export class CashTransactionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  sto_id: number;

  @Column()
  user_id: number;

  @Column()
  withdrawal: number;

  @Column({ length: 100, nullable: true })
  info: string | null;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  withdrawal_date: Date | string;
}

