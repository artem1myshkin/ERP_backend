import { Request, Response } from 'express';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { SalaryEntity } from '../../database/entities/Salary.entity';
import { latestFromArray, nextId, nextVersion } from '../../database/version-helpers';
import { logError } from '../../common/logging/app-logger';

async function getAll(sto_id: number) {
  return latestFromArray(await getTenantDS(sto_id).getRepository(SalaryEntity).find({ where: { sto_id } }));
}

class SalaryController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json(await getAll(sto_id));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё Р·Р°СЂРїР»Р°С‚' }); }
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
      return res.json(await getTenantDS(sto_id).getRepository(SalaryEntity).find({ where: { sto_id } }));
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

  async totalEarned(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const all = await getAll(sto_id);
      return res.json(all.reduce((s, r) => s + (parseFloat(r.earned as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async totalEmployeeEarned(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const employee_id = Number(req.query.employee_id);
      const all = await getAll(sto_id);
      return res.json(all.filter((s) => s.employee_id === employee_id).reduce((s, r) => s + (parseFloat(r.earned as any) || 0), 0));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { salary_type, salary_date, employee_id, earned, is_deleted } = req.body;
      const repo = ds.getRepository(SalaryEntity);
      const id = await nextId(repo, sto_id);
      await repo.save({ id, version: 1, sto_id, salary_type, salary_date: salary_date ?? new Date(), employee_id, earned, is_deleted: is_deleted ?? false });
      return res.json({ message: 'Р—Р°СЂРїР»Р°С‚Р° СЃРѕР·РґР°РЅР°' });
    } catch (err) {
      logError('SalaryController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р·Р°СЂРїР»Р°С‚С‹' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { id, salary_type, salary_date, employee_id, earned, is_deleted } = req.body;
      const repo = ds.getRepository(SalaryEntity);
      const ver = await nextVersion(repo, id, sto_id);
      await repo.save({ id, version: ver, sto_id, salary_type, salary_date, employee_id, earned, is_deleted: is_deleted ?? false });
      return res.json({ message: 'Р—Р°СЂРїР»Р°С‚Р° РѕР±РЅРѕРІР»РµРЅР°' });
    } catch (err) {
      logError('SalaryController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё Р·Р°СЂРїР»Р°С‚С‹' });
    }
  }

  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const id = Number(req.query.id ?? req.body.id);
      const repo = ds.getRepository(SalaryEntity);
      const rows = await repo.findBy({ id, sto_id } as any);
      if (!rows.length) return res.status(404).json({ message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
      const maxVer = Math.max(...rows.map((r) => r.version));
      const current = rows.find((r) => r.version === maxVer)!;
      await repo.save({ ...current, version: maxVer + 1, is_deleted: true });
      return res.json({ message: 'Р—Р°СЂРїР»Р°С‚Р° СѓРґР°Р»РµРЅР°' });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СѓРґР°Р»РµРЅРёРё' }); }
  }
}

export default new SalaryController();


