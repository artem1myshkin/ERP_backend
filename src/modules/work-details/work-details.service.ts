import { Request, Response } from 'express';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { WorkDetailEntity } from '../../database/entities/WorkDetail.entity';
import { latestFromArray, nextId, nextVersion } from '../../database/version-helpers';
import { logError } from '../../common/logging/app-logger';

async function getAll(sto_id: number) {
  return latestFromArray(await getTenantDS(sto_id).getRepository(WorkDetailEntity).find({ where: { sto_id } }));
}

class WorkDetailsController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json(await getAll(sto_id));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё СЂР°Р±РѕС‚' }); }
  }

  async getByCar(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const car_id = Number(req.query.car_id);
      return res.json((await getAll(sto_id)).filter((w) => w.car_id === car_id));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { car_id, name, repair_work, paint_work, total_cost, work_type, repair_hours, installation_hours, RS_hours, paint_hours, is_changed, is_deleted } = req.body;
      const repo = ds.getRepository(WorkDetailEntity);
      const id = await nextId(repo, sto_id);
      await repo.save({ id, version: 1, sto_id, car_id, name, repair_work, paint_work, total_cost, work_type, repair_hours, installation_hours, RS_hours, paint_hours, is_changed: is_changed ?? false, is_deleted: is_deleted ?? null });
      return res.json({ message: 'Р Р°Р±РѕС‚Р° РґРѕР±Р°РІР»РµРЅР°' });
    } catch (err) {
      logError('WorkDetailsController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё СЂР°Р±РѕС‚С‹' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { id, car_id, name, repair_work, paint_work, total_cost, work_type, repair_hours, installation_hours, RS_hours, paint_hours, is_changed, is_deleted } = req.body;
      const repo = ds.getRepository(WorkDetailEntity);
      const ver = await nextVersion(repo, id, sto_id);
      await repo.save({ id, version: ver, sto_id, car_id, name, repair_work, paint_work, total_cost, work_type, repair_hours, installation_hours, RS_hours, paint_hours, is_changed: is_changed ?? false, is_deleted: is_deleted ?? null });
      return res.json({ message: 'Р Р°Р±РѕС‚Р° РѕР±РЅРѕРІР»РµРЅР°' });
    } catch (err) {
      logError('WorkDetailsController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё СЂР°Р±РѕС‚С‹' });
    }
  }
}

export default new WorkDetailsController();


