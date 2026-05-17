import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('images')
export class ImageEntity {
  @PrimaryColumn()
  id: number;

  @PrimaryColumn()
  sto_id: number;

  @Column({ length: 500, nullable: true })
  key: string | null;

  @Column({ length: 255, nullable: true })
  mime: string | null;
}
