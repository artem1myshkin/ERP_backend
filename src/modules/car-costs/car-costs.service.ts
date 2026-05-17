import { Request, Response } from 'express';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { CarCostEntity } from '../../database/entities/CarCost.entity';
import { latestFromArray, nextId, currentRecord } from '../../database/version-helpers';
import { logError } from '../../common/logging/app-logger';

function sameDay(a: any, b: any): boolean {
  const d1 = new Date(a); d1.setHours(0,0,0,0);
  const d2 = new Date(b); d2.setHours(0,0,0,0);
  return d1.getTime() === d2.getTime();
}
async function getAll(sto_id: number) {
  return latestFromArray(await getTenantDS(sto_id).getRepository(CarCostEntity).find({ where: { sto_id } }));
}

class CarCostsController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json(await getAll(sto_id));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё СЂР°СЃС…РѕРґРѕРІ РїРѕ РјР°С€РёРЅР°Рј' }); }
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

  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const id = Number(req.query.id);
      const all = await getAll(sto_id);
      return res.json(all.find((c) => c.id === id) ?? { message: `Р Р°СЃС…РѕРґ СЃ id: ${id} РЅРµ РЅР°Р№РґРµРЅ` });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getTotalCost(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const car_id = Number(req.query.car_id);
      const all = await getAll(sto_id);
      return res.json(all.filter((c) => c.car_id === car_id).reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getTotalCostAlt(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const car_id = Number(req.query.car_id);
      const all = await getAll(sto_id);
      return res.json(all.filter((c) => c.car_id === car_id && c.category !== 'РљСЂР°СЃРєР°').reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async paintCost(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const car_id = Number(req.query.car_id);
      const all = await getAll(sto_id);
      return res.json(all.filter((c) => c.car_id === car_id && c.category === 'РљСЂР°СЃРєР°').reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getByDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° РґР°С‚Р°' });
      return res.json((await getAll(sto_id)).filter((c) => c.payment_date && sameDay(c.payment_date, date)));
    } catch (err) { return res.json(err); }
  }

  async getSumByDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° РґР°С‚Р°' });
      return res.json((await getAll(sto_id)).filter((c) => c.payment_date && sameDay(c.payment_date, date)).reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0));
    } catch (err) { return res.json(err); }
  }

  async getSumUpToDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° РґР°С‚Р°' });
      return res.json((await getAll(sto_id)).filter((c) => c.payment_date && new Date(c.payment_date) <= new Date(date)).reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0));
    } catch (err) { return res.json(err); }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { car_id, expense_type, category, info, cost, payment_date, receipt_date, is_deleted } = req.body;
      const repo = ds.getRepository(CarCostEntity);
      const id = await nextId(repo, sto_id);
      await repo.save({ id, version: 1, sto_id, car_id, expense_type, category, info, cost, payment_date, receipt_date, timestamp: new Date(), is_deleted: is_deleted ?? false });
      return res.json({ message: 'Р Р°СЃС…РѕРґ РїРѕ РјР°С€РёРЅРµ СЃРѕР·РґР°РЅ' });
    } catch (err) {
      logError('CarCostsController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё СЂР°СЃС…РѕРґР°' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { id, car_id, expense_type, category, info, cost, payment_date, receipt_date, is_deleted } = req.body;
      const repo = ds.getRepository(CarCostEntity);
      const current = await currentRecord(repo, id, sto_id);
      const ver = current ? current.version + 1 : 1;
      await repo.save({ id, version: ver, sto_id, car_id, expense_type, category, info, cost, payment_date, receipt_date, timestamp: current?.timestamp ?? new Date(), is_deleted: is_deleted ?? false });
      return res.json({ message: 'Р Р°СЃС…РѕРґ РїРѕ РјР°С€РёРЅРµ РѕР±РЅРѕРІР»С‘РЅ' });
    } catch (err) {
      logError('CarCostsController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё' });
    }
  }

  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const id = Number(req.query.id ?? req.body.id);
      const repo = ds.getRepository(CarCostEntity);
      const current = await currentRecord(repo, id, sto_id);
      if (!current) return res.status(404).json({ message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
      await repo.save({ ...current, version: current.version + 1, is_deleted: true });
      return res.json({ message: 'Р Р°СЃС…РѕРґ СѓРґР°Р»С‘РЅ' });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СѓРґР°Р»РµРЅРёРё' }); }
  }
}

export default new CarCostsController();


