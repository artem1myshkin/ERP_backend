import { Request, Response } from 'express';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { ReceivedEntity } from '../../database/entities/Received.entity';
import { latestFromArray, nextId, nextVersion } from '../../database/version-helpers';
import { logError } from '../../common/logging/app-logger';

function sameDay(a: any, b: any): boolean {
  const d1 = new Date(a); d1.setHours(0,0,0,0);
  const d2 = new Date(b); d2.setHours(0,0,0,0);
  return d1.getTime() === d2.getTime();
}
async function getAll(sto_id: number) {
  return latestFromArray(await getTenantDS(sto_id).getRepository(ReceivedEntity).find({ where: { sto_id } }));
}

class ReceivedController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json(await getAll(sto_id));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РІС‹РїР»Р°С‚' }); }
  }

  async getMaxId(req: Request, res: Response): Promise<Response> {
    try {
      return res.json((await getAll(getRequestStoId(req))).length);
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

  async getAllVersion(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json(await getTenantDS(sto_id).getRepository(ReceivedEntity).find({ where: { sto_id } }));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const id = Number(req.query.id);
      const all = await getAll(sto_id);
      return res.json(all.find((r) => r.id === id) ?? { message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async totalEmployeeReceived(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const employee_id = Number(req.query.employee_id);
      const all = await getAll(sto_id);
      return res.json(all.filter((r) => r.employee_id === employee_id).reduce((s, r) => s + (parseFloat(r.amount as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async totalReceived(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const all = await getAll(sto_id);
      return res.json(all.reduce((s, r) => s + (parseFloat(r.amount as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getByDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° РґР°С‚Р°' });
      return res.json((await getAll(sto_id)).filter((r) => r.date && sameDay(r.date, date)));
    } catch (err) { return res.json(err); }
  }

  async getSumByDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° РґР°С‚Р°' });
      return res.json((await getAll(sto_id)).filter((r) => r.date && sameDay(r.date, date)).reduce((s, r) => s + (parseFloat(r.amount as any) || 0), 0));
    } catch (err) { return res.json(err); }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { employee_id, amount, info, type, date, is_deleted } = req.body;
      const repo = ds.getRepository(ReceivedEntity);
      const id = await nextId(repo, sto_id);
      await repo.save({ id, version: 1, sto_id, employee_id, amount, info, type, date: date ?? new Date(), is_deleted: is_deleted ?? false });
      return res.json({ message: 'Р’С‹РїР»Р°С‚Р° СЃРѕР·РґР°РЅР°' });
    } catch (err) {
      logError('ReceivedController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё РІС‹РїР»Р°С‚С‹' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { id, employee_id, amount, info, type, date, is_deleted } = req.body;
      const repo = ds.getRepository(ReceivedEntity);
      const ver = await nextVersion(repo, id, sto_id);
      await repo.save({ id, version: ver, sto_id, employee_id, amount, info, type, date, is_deleted: is_deleted ?? false });
      return res.json({ message: 'Р’С‹РїР»Р°С‚Р° РѕР±РЅРѕРІР»РµРЅР°' });
    } catch (err) {
      logError('ReceivedController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё РІС‹РїР»Р°С‚С‹' });
    }
  }

  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const id = Number(req.query.id ?? req.body.id);
      const repo = ds.getRepository(ReceivedEntity);
      const rows = await repo.findBy({ id, sto_id } as any);
      if (!rows.length) return res.status(404).json({ message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
      const maxVer = Math.max(...rows.map((r) => r.version));
      const current = rows.find((r) => r.version === maxVer)!;
      await repo.save({ ...current, version: maxVer + 1, is_deleted: true });
      return res.json({ message: 'Р’С‹РїР»Р°С‚Р° СѓРґР°Р»РµРЅР°' });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СѓРґР°Р»РµРЅРёРё' }); }
  }
}

export default new ReceivedController();


