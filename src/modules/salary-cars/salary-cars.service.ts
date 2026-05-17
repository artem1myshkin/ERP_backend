import { Request, Response } from 'express';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { SalaryCarEntity } from '../../database/entities/SalaryCar.entity';
import { CarEntity } from '../../database/entities/Car.entity';
import { latestFromArray, nextId, nextVersion } from '../../database/version-helpers';
import { logError } from '../../common/logging/app-logger';

async function getAll(sto_id: number) {
  return latestFromArray(await getTenantDS(sto_id).getRepository(SalaryCarEntity).find({ where: { sto_id } }));
}
async function getCarsOut(sto_id: number) {
  const all = latestFromArray(await getTenantDS(sto_id).getRepository(CarEntity).find({ where: { sto_id } }));
  return all.filter((c) => c.out_fact);
}

class SalaryCarsController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const salary = await getAll(sto_id);
      const carsOut = await getCarsOut(sto_id);
      const ids = carsOut.map((c) => c.id);
      return res.json(salary.filter((s) => ids.includes(s.car_id)));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё Р·Р°СЂРїР»Р°С‚ РїРѕ РјР°С€РёРЅР°Рј' }); }
  }

  async getAllVersion(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json(await getAll(sto_id));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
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
      return res.json(all.find((s) => s.id === id) ?? { message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getByCarId(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const car_id = Number(req.query.car_id);
      return res.json((await getAll(sto_id)).filter((s) => s.car_id === car_id));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async materials(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const car_id = Number(req.query.car_id);
      const all = await getAll(sto_id);
      return res.json(all.filter((s) => s.car_id === car_id && s.salary_type === 'РњР°С‚РµСЂРёР°Р»С‹').reduce((sum, s) => sum + (parseFloat(s.earned as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getTotalSalary(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const car_id = Number(req.query.car_id);
      const all = await getAll(sto_id);
      return res.json(all.filter((s) => s.car_id === car_id).reduce((sum, s) => sum + (parseFloat(s.earned as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async totalEmployeeEarned(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const employee_id = Number(req.query.employee_id);
      const salary = await getAll(sto_id);
      const carsOut = await getCarsOut(sto_id);
      const ids = carsOut.map((c) => c.id);
      return res.json(salary.filter((s) => s.employee_id === employee_id && ids.includes(s.car_id)).reduce((sum, s) => sum + (parseFloat(s.earned as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async totalEarned(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const salary = await getAll(sto_id);
      const carsOut = await getCarsOut(sto_id);
      const ids = carsOut.map((c) => c.id);
      return res.json(salary.filter((s) => ids.includes(s.car_id)).reduce((sum, s) => sum + (parseFloat(s.earned as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { salary_type, car_id, salary_date, employee_id, earned, is_deleted } = req.body;
      const repo = ds.getRepository(SalaryCarEntity);
      const id = await nextId(repo, sto_id);
      await repo.save({ id, version: 1, sto_id, salary_type, car_id, salary_date: salary_date ?? new Date(), employee_id, earned, is_deleted: is_deleted ?? false });
      return res.json({ message: 'Р—Р°РїРёСЃСЊ Р·Р°СЂРїР»Р°С‚С‹ РїРѕ РјР°С€РёРЅРµ СЃРѕР·РґР°РЅР°' });
    } catch (err) {
      logError('SalaryCarsController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { id, salary_type, car_id, salary_date, employee_id, earned, is_deleted } = req.body;
      const repo = ds.getRepository(SalaryCarEntity);
      const ver = await nextVersion(repo, id, sto_id);
      await repo.save({ id, version: ver, sto_id, salary_type, car_id, salary_date, employee_id, earned, is_deleted: is_deleted ?? false });
      return res.json({ message: 'Р—Р°РїРёСЃСЊ РѕР±РЅРѕРІР»РµРЅР°' });
    } catch (err) {
      logError('SalaryCarsController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё' });
    }
  }

  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const id = Number(req.query.id ?? req.body.id);
      const repo = ds.getRepository(SalaryCarEntity);
      const rows = await repo.findBy({ id, sto_id } as any);
      if (!rows.length) return res.status(404).json({ message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
      const maxVer = Math.max(...rows.map((r) => r.version));
      const current = rows.find((r) => r.version === maxVer)!;
      await repo.save({ ...current, version: maxVer + 1, is_deleted: true });
      return res.json({ message: 'Р—Р°РїРёСЃСЊ СѓРґР°Р»РµРЅР°' });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СѓРґР°Р»РµРЅРёРё' }); }
  }
}

export default new SalaryCarsController();


