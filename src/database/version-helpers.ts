import { Repository } from 'typeorm';
import _ from 'lodash';

/** Возвращает последние версии записей без удалённых (только для этого тенанта) */
export async function getLatest<T extends { id: number; version: number; is_deleted: boolean | null }>(
  repo: Repository<T>,
  sto_id: number,
): Promise<T[]> {
  const all = await repo.find({ where: { sto_id } as any });
  return latestFromArray(all);
}

/** Фильтрует массив до последних версий без удалённых */
export function latestFromArray<T extends { id: number; version: number; is_deleted: boolean | null }>(
  all: T[],
): T[] {
  const grouped = _.groupBy(all, 'id');
  return _.values(grouped)
    .map((group) => _.maxBy(group, 'version')!)
    .filter((r) => !r.is_deleted);
}

/** Следующий свободный id в таблице для данного тенанта */
export async function nextId<T extends { id: number }>(repo: Repository<T>, sto_id: number): Promise<number> {
  const last = await repo.find({ where: { sto_id } as any, order: { id: 'DESC' } as any, take: 1 });
  return last.length === 0 ? 1 : last[0].id + 1;
}

/** Максимальная версия для данного id и тенанта */
export async function nextVersion<T extends { id: number; version: number }>(
  repo: Repository<T>,
  id: number,
  sto_id: number,
): Promise<number> {
  const rows = await repo.findBy({ id, sto_id } as any);
  if (rows.length === 0) return 1;
  return Math.max(...rows.map((r) => r.version)) + 1;
}

/** Текущая запись (последняя версия) по id и тенанту */
export async function currentRecord<T extends { id: number; version: number; is_deleted: boolean | null }>(
  repo: Repository<T>,
  id: number,
  sto_id: number,
): Promise<T | null> {
  const rows = await repo.findBy({ id, sto_id } as any);
  if (rows.length === 0) return null;
  return _.maxBy(rows, 'version') ?? null;
}
