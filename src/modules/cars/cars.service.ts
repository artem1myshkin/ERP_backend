import { Request, Response } from 'express';
import dayjs from 'dayjs';
import _ from 'lodash';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { CarEntity } from '../../database/entities/Car.entity';
import { DetailEntity } from '../../database/entities/Detail.entity';
import { latestFromArray, nextId, nextVersion } from '../../database/version-helpers';
import { logError } from '../../common/logging/app-logger';

const PAY_TYPE_CASH = 'нал';

function datesValid(...dates: (string | null | undefined)[]): boolean {
  return dates.every((d) => d == null || dayjs(d, 'YYYY-MM-DD', true).isValid());
}

async function getAllCars(sto_id: number) {
  const ds = getTenantDS(sto_id);
  const all = await ds.getRepository(CarEntity).find({ where: { sto_id } });
  return latestFromArray(all);
}

class CarsController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json(await getAllCars(sto_id));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РјР°С€РёРЅ' });
    }
  }

  async getCarsIn(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const cars = await getAllCars(sto_id);
      return res.json(cars.filter((c) => c.in_fact && !c.out_fact));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РјР°С€РёРЅ' });
    }
  }

  async getCarsOnList(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const cars = await getAllCars(sto_id);
      return res.json(cars.filter((c) => !c.out_fact));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РјР°С€РёРЅ' });
    }
  }

  async getMaxId(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json((await getAllCars(sto_id)).length);
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РјР°С€РёРЅ' });
    }
  }

  async getAllPagination(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { pageParam, size } = req.query;
      const cars = await getAllCars(sto_id);
      return res.json(cars.slice(Number(pageParam) - Number(size), Number(pageParam)));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РјР°С€РёРЅ' });
    }
  }

  async getAllVersion(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      return res.json(await ds.getRepository(CarEntity).find({ where: { sto_id } }));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РјР°С€РёРЅ' });
    }
  }

  async getMaxIdVersion(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const count = await ds.getRepository(CarEntity).count({ where: { sto_id } });
      return res.json(count - 1);
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РјР°С€РёРЅ' });
    }
  }

  async getAllVersionPagination(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { pageParam, size } = req.query;
      const all = await ds.getRepository(CarEntity).find({ where: { sto_id } });
      return res.json(all.slice(Number(pageParam) - Number(size), Number(pageParam)));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РјР°С€РёРЅ' });
    }
  }

  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const id = Number(req.query.id);
      const cars = await getAllCars(sto_id);
      const car = cars.find((c) => c.id === id);
      return res.json(car ?? { message: `РњР°С€РёРЅР° СЃ id: ${id} РЅРµ РЅР°Р№РґРµРЅР°` });
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РјР°С€РёРЅС‹' });
    }
  }

  async getByDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° РґР°С‚Р°' });
      const cars = await getAllCars(sto_id);
      const result = cars.filter(({ out_fact }) => {
        if (!out_fact) return false;
        return new Date(out_fact).toISOString().split('T')[0] === new Date(date).toISOString().split('T')[0];
      });
      return res.json(result);
    } catch (err) {
      return res.json(err);
    }
  }

  async getCashCars(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const cars = await getAllCars(sto_id);
      const result = cars
        .filter((c) => c.pay_type === PAY_TYPE_CASH || c.prepayment_paytipe === PAY_TYPE_CASH)
        .map((c) => ({
          name: c.name,
          price: c.pay_type === PAY_TYPE_CASH ? c.price : null,
          prepayment: c.prepayment_paytipe === PAY_TYPE_CASH ? c.prepayment : null,
          in_fact: c.in_fact,
          out_fact: c.out_fact,
        }));
      return res.json(result);
    } catch (err) {
      return res.json(err);
    }
  }

  async getUndefinedCars(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const cars = await getAllCars(sto_id);
      return res.json(cars.filter((c) => c.out_fact && !c.pay_type));
    } catch (err) {
      return res.json(err);
    }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const userId = getRequestUserId(req);
      const ds = getTenantDS(sto_id);
      const { car_number, name, client_name, contacts, in_plan, in_fact, out_plan, out_fact,
        price, paint, prepayment, info, pay_type, priem, detail, is_deleted, prepayment_paytipe } = req.body;

      if (!datesValid(in_plan, in_fact, out_plan, out_fact)) {
        return res.status(400).json({ message: 'РћС€РёР±РєР° РІ РґР°С‚Р°С… РјР°С€РёРЅС‹' });
      }

      const repo = ds.getRepository(CarEntity);
      const id = await nextId(repo, sto_id);
      await repo.save({
        id, version: 1, sto_id, user_login: String(userId), car_number, name, client_name,
        contacts, priem, in_plan, in_fact, out_plan, out_fact, price, paint,
        prepayment, info, pay_type, detail, is_deleted: is_deleted ?? false, prepayment_paytipe,
      });
      return res.json({ message: 'РњР°С€РёРЅР° СЃРѕР·РґР°РЅР°' });
    } catch (err) {
      logError('CarsController', 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё РјР°С€РёРЅС‹:', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё РјР°С€РёРЅС‹' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const userId = getRequestUserId(req);
      const ds = getTenantDS(sto_id);
      const { id, car_number, name, client_name, contacts, in_plan, in_fact, out_plan, out_fact,
        price, paint, prepayment, info, pay_type, priem, detail, is_deleted, prepayment_paytipe } = req.body;

      if (!datesValid(in_plan, in_fact, out_plan, out_fact)) {
        return res.status(400).json({ message: 'РћС€РёР±РєР° РІ РґР°С‚Р°С… РјР°С€РёРЅС‹' });
      }

      if (!detail) {
        const detailRepo = ds.getRepository(DetailEntity);
        const allDetails = await detailRepo.findBy({ car_id: id, sto_id } as any);
        const activeDetails = latestFromArray(allDetails);
        if (activeDetails.length > 0) {
          return res.status(400).json({ message: 'РќРµР»СЊР·СЏ РїРѕСЃС‚Р°РІРёС‚СЊ В«Р—Р°РїС‡Р°СЃС‚Рё РЅРµ С‚СЂРµР±СѓРµС‚СЃСЏВ» вЂ” РїРѕ РјР°С€РёРЅРµ СѓР¶Рµ РµСЃС‚СЊ Р·Р°РїС‡Р°СЃС‚Рё РІ Р·Р°РєР°Р·-РЅР°СЂСЏРґРµ' });
        }
      }

      const repo = ds.getRepository(CarEntity);
      const ver = await nextVersion(repo, id, sto_id);
      await repo.save({
        id, version: ver, sto_id, user_login: String(userId), car_number, name, client_name,
        contacts, priem, in_plan, in_fact, out_plan, out_fact, price, paint,
        prepayment, info, pay_type, detail, is_deleted: is_deleted ?? false, prepayment_paytipe,
      });
      return res.json({ message: `РњР°С€РёРЅР° СЃ id: ${id} - РѕР±РЅРѕРІР»РµРЅР°` });
    } catch (err) {
      logError('CarsController', 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё РјР°С€РёРЅС‹:', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё РјР°С€РёРЅС‹' });
    }
  }

  // legacy stub
  delete(req: Request, res: Response): void {
    res.status(501).json({ message: 'РќРµ СЂРµР°Р»РёР·РѕРІР°РЅРѕ' });
  }

  // legacy stub
  getByDates(req: Request, res: Response): void {
    res.status(501).json({ message: 'РќРµ СЂРµР°Р»РёР·РѕРІР°РЅРѕ' });
  }
}

export default new CarsController();


