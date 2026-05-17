import { Request, Response } from 'express';
import _ from 'lodash';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { ScheduleEntity } from '../../database/entities/Schedule.entity';
import { logError } from '../../common/logging/app-logger';

async function getAll(sto_id: number) {
  const all = await getTenantDS(sto_id).getRepository(ScheduleEntity).find({ where: { sto_id } });
  return _.sortBy(all, ['work_date']);
}

class WorkScheduleController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json(await getAll(sto_id));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё СЂР°СЃРїРёСЃР°РЅРёСЏ' }); }
  }

  async getMaxId(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json((await getAll(sto_id)).length - 1);
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getAllPagination(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { pageParam, size } = req.query;
      const all = await getAll(sto_id);
      return res.json(all.slice(Number(pageParam) - Number(size), Number(pageParam)));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const id = Number(req.query.id);
      const repo = getTenantDS(sto_id).getRepository(ScheduleEntity);
      return res.json(await repo.findOneBy({ id }) ?? { message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getByDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° РґР°С‚Р°' });
      const all = await getAll(sto_id);
      const filterDate = new Date(date);
      return res.json(all.filter((item) => {
        const d = new Date(item.work_date);
        return d.getFullYear() === filterDate.getFullYear() && d.getMonth() === filterDate.getMonth() && d.getDate() === filterDate.getDate();
      }));
    } catch (err) { return res.json(err); }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { employee_id, work_hour_1, work_hour_2, work_hour_3, work_hour_4, work_hour_5, work_hour_6, work_hour_7, work_hour_8, work_date } = req.body;
      const repo = ds.getRepository(ScheduleEntity);
      const entry = repo.create({ sto_id, employee_id, work_hour_1, work_hour_2, work_hour_3, work_hour_4, work_hour_5, work_hour_6, work_hour_7, work_hour_8, work_date });
      await repo.save(entry);
      return res.json({ message: 'Р Р°СЃРїРёСЃР°РЅРёРµ СЃРѕР·РґР°РЅРѕ' });
    } catch (err) {
      logError('WorkScheduleController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё СЂР°СЃРїРёСЃР°РЅРёСЏ' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { id, employee_id, work_hour_1, work_hour_2, work_hour_3, work_hour_4, work_hour_5, work_hour_6, work_hour_7, work_hour_8, work_date } = req.body;
      const repo = ds.getRepository(ScheduleEntity);
      await repo.update(id, { employee_id, work_hour_1, work_hour_2, work_hour_3, work_hour_4, work_hour_5, work_hour_6, work_hour_7, work_hour_8, work_date });
      return res.json({ message: 'Р Р°СЃРїРёСЃР°РЅРёРµ РѕР±РЅРѕРІР»РµРЅРѕ' });
    } catch (err) {
      logError('WorkScheduleController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё' });
    }
  }

  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const id = Number(req.query.id ?? req.body.id);
      if (!id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ ID' });
      await getTenantDS(sto_id).getRepository(ScheduleEntity).delete(id);
      return res.json({ message: 'Р Р°СЃРїРёСЃР°РЅРёРµ СѓРґР°Р»РµРЅРѕ' });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СѓРґР°Р»РµРЅРёРё' }); }
  }
}

export default new WorkScheduleController();


