import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('kpi')
export class KpiEntity {
  @PrimaryColumn()
  id: number;

  @PrimaryColumn()
  sto_id: number;

  @Column({ default: 100 })
  kpi: number;
}

