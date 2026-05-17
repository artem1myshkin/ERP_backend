import { Request, Response } from 'express';
import dayjs from 'dayjs';
import _ from 'lodash';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { DetailEntity } from '../../database/entities/Detail.entity';
import { CarEntity } from '../../database/entities/Car.entity';
import { latestFromArray, nextId, nextVersion } from '../../database/version-helpers';
import { logError } from '../../common/logging/app-logger';

function datesValid(...dates: (string | null | undefined)[]): boolean {
  return dates.every((d) => d == null || dayjs(d, 'YYYY-MM-DD', true).isValid());
}
function sameDay(a: Date | string, b: Date | string): boolean {
  const d1 = new Date(a); d1.setHours(0, 0, 0, 0);
  const d2 = new Date(b); d2.setHours(0, 0, 0, 0);
  return d1.getTime() === d2.getTime();
}

async function getAll(sto_id: number) {
  const ds = getTenantDS(sto_id);
  return latestFromArray(await ds.getRepository(DetailEntity).find({ where: { sto_id } }));
}

class DetailsController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json(await getAll(sto_id));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РґРµС‚Р°Р»РµР№' }); }
  }

  async getMaxId(req: Request, res: Response): Promise<Response> {
    try {
      return res.json((await getAll(getRequestStoId(req))).length);
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РґРµС‚Р°Р»РµР№' }); }
  }

  async getAllPagination(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { pageParam, size } = req.query;
      return res.json((await getAll(sto_id)).slice(Number(pageParam) - Number(size), Number(pageParam)));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РґРµС‚Р°Р»РµР№' }); }
  }

  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const id = Number(req.query.id);
      return res.json((await getAll(sto_id)).find((d) => d.id === id) ?? { message: `Р—/Р§ СЃ id: ${id} РЅРµ РЅР°Р№РґРµРЅР°` });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РґРµС‚Р°Р»Рё' }); }
  }

  async getByCarId(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json((await getAll(sto_id)).filter((d) => d.car_id === Number(req.query.id)));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РґРµС‚Р°Р»РµР№' }); }
  }

  async getStatus(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const car_id = Number(req.query.id);
      if (!car_id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ car_id' });
      const ds = getTenantDS(sto_id);
      const details = (await getAll(sto_id)).filter((d) => d.car_id === car_id);
      const allCars = latestFromArray(await ds.getRepository(CarEntity).find({ where: { sto_id } }));
      const car = allCars.find((c) => c.id === car_id);
      if (!car) return res.json('');
      const now = new Date();
      if (car.out_fact) return res.json('');
      if (car.detail === false && details.length === 0) return res.json('РќРµ С‚СЂРµР±СѓСЋС‚СЃСЏ');
      if (details.length === 0) return res.json('РќР°РґРѕ С‡С‚Рѕ-С‚Рѕ?!');
      if (details.some((d) => !d.in_p)) return res.json('РќР°РґРѕ Р·Р°РєР°Р·Р°С‚СЊ!');
      if (details.every((d) => d.in_f)) return res.json('Р’СЃРµ РїСЂРёРµС…Р°Р»Рѕ');
      if (details.some((d) => !d.in_f && new Date(d.in_p!) < now)) return res.json('РћРїР°Р·РґС‹РІР°СЋС‚');
      const latest = _.orderBy(details, ['in_p'], ['desc'])[0];
      return res.json(`РџСЂРёРµРґСѓС‚ ${new Date(latest.in_p!).toLocaleDateString('ru-RU')}`);
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё СЃС‚Р°С‚СѓСЃР°' }); }
  }

  async getTotalClientCost(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const car_id = Number(req.query.car_id);
      if (!car_id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ car_id' });
      return res.json((await getAll(sto_id)).filter((d) => d.car_id === car_id).reduce((s, d) => s + (parseFloat(d.cost_client as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getTotalCost(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const car_id = Number(req.query.id);
      if (!car_id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ id' });
      return res.json((await getAll(sto_id)).filter((d) => d.car_id === car_id).reduce((s, d) => s + (parseFloat(d.price as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getByDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° РґР°С‚Р°' });
      return res.json((await getAll(sto_id)).filter((d) => d.p_date && sameDay(d.p_date, date)));
    } catch (err) { return res.json(err); }
  }

  async getSumByDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° РґР°С‚Р°' });
      return res.json((await getAll(sto_id)).filter((d) => d.p_date && sameDay(d.p_date, date)).reduce((s, d) => s + (parseFloat(d.price as any) || 0), 0));
    } catch (err) { return res.json(err); }
  }

  async getSumUpToDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° РґР°С‚Р°' });
      return res.json((await getAll(sto_id)).filter((d) => d.p_date && new Date(d.p_date) <= new Date(date)).reduce((s, d) => s + (parseFloat(d.price as any) || 0), 0));
    } catch (err) { return res.json(err); }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const userId = getRequestUserId(req);
      const ds = getTenantDS(sto_id);
      const { car_id, name, price, cost_client, p_date, in_p, in_f, is_deleted } = req.body;
      if (!datesValid(p_date, in_p, in_f)) return res.status(400).json({ message: 'РћС€РёР±РєР° РІ РґР°С‚Р°С… РґРµС‚Р°Р»Рё' });
      const repo = ds.getRepository(DetailEntity);
      const id = await nextId(repo, sto_id);
      await repo.save({ id, version: 1, sto_id, user_login: String(userId), car_id, name, price, cost_client, p_date, in_p, in_f, is_deleted: is_deleted ?? false });
      return res.json({ message: 'Р—/Р§ РґРѕР±Р°РІР»РµРЅР°' });
    } catch (err) {
      logError('DetailsController', 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё РґРµС‚Р°Р»Рё:', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё РґРµС‚Р°Р»Рё' });
    }
  }

  async createCount(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const userId = getRequestUserId(req);
      const ds = getTenantDS(sto_id);
      const { car_id, name, price, cost_client, p_date, in_p, in_f, is_deleted, count } = req.body;
      if (!datesValid(p_date, in_p, in_f)) return res.status(400).json({ message: 'РћС€РёР±РєР° РІ РґР°С‚Р°С… РґРµС‚Р°Р»Рё' });
      const repo = ds.getRepository(DetailEntity);
      for (let i = 0; i < count; i++) {
        const id = await nextId(repo, sto_id);
        await repo.save({ id, version: 1, sto_id, user_login: String(userId), car_id, name, price, cost_client, p_date, in_p, in_f, is_deleted: is_deleted ?? false });
      }
      return res.json({ message: 'Р—/Р§ РґРѕР±Р°РІР»РµРЅС‹' });
    } catch (err) {
      logError('DetailsController', 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё РґРµС‚Р°Р»РµР№:', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё РґРµС‚Р°Р»РµР№' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const userId = getRequestUserId(req);
      const ds = getTenantDS(sto_id);
      const { id, car_id, name, price, cost_client, p_date, in_p, in_f, is_deleted } = req.body;
      if (!datesValid(p_date, in_p, in_f)) return res.status(400).json({ message: 'РћС€РёР±РєР° РІ РґР°С‚Р°С… РґРµС‚Р°Р»Рё' });
      const repo = ds.getRepository(DetailEntity);
      const ver = await nextVersion(repo, id, sto_id);
      await repo.save({ id, version: ver, sto_id, user_login: String(userId), car_id, name, price, cost_client, p_date, in_p, in_f, is_deleted: is_deleted ?? false });
      return res.json({ message: 'Р—/Р§ РѕР±РЅРѕРІР»РµРЅР°' });
    } catch (err) {
      logError('DetailsController', 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё РґРµС‚Р°Р»Рё:', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё РґРµС‚Р°Р»Рё' });
    }
  }

  delete(req: Request, res: Response): void { res.status(501).json({ message: 'РќРµ СЂРµР°Р»РёР·РѕРІР°РЅРѕ' }); }
}

export default new DetailsController();


