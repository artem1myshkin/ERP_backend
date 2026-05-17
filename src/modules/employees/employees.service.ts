import { Request, Response } from 'express';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { EmployeeEntity } from '../../database/entities/Employee.entity';
import { logError } from '../../common/logging/app-logger';

async function getActive(sto_id: number) {
  const all = await getTenantDS(sto_id).getRepository(EmployeeEntity).find({ where: { sto_id } });
  return all.filter((e) => !e.termination_date);
}

class EmployeesController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json(await getActive(sto_id));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё СЃРѕС‚СЂСѓРґРЅРёРєРѕРІ' }); }
  }

  async getWorkers(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const all = await getActive(sto_id);
      return res.json(all.filter((e) => ['РњР°Р»СЏСЂ', 'РЎР»РµСЃР°СЂСЊ', 'Р РёС…С‚РѕРІС‰РёРє'].includes(e.position)));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getMaxId(req: Request, res: Response): Promise<Response> {
    try {
      return res.json((await getActive(getRequestStoId(req))).length);
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getAllPagination(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { pageParam, size } = req.query;
      const all = await getActive(sto_id);
      return res.json(all.slice(Number(pageParam) - Number(size), Number(pageParam)));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const id = Number(req.query.id);
      const repo = getTenantDS(sto_id).getRepository(EmployeeEntity);
      return res.json(await repo.findOneBy({ id, sto_id }) ?? { message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { full_name, position, hire_date, termination_date, image } = req.body;
      if (!full_name || !position || !hire_date) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅС‹ РѕР±СЏР·Р°С‚РµР»СЊРЅС‹Рµ РїРѕР»СЏ' });
      const repo = getTenantDS(sto_id).getRepository(EmployeeEntity);
      const employee = repo.create({ sto_id, full_name, position, hire_date, termination_date, image });
      await repo.save(employee);
      return res.json({ message: 'РЎРѕС‚СЂСѓРґРЅРёРє СЃРѕР·РґР°РЅ' });
    } catch (err) {
      logError('EmployeesController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё СЃРѕС‚СЂСѓРґРЅРёРєР°' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { id, full_name, position, hire_date, termination_date, image } = req.body;
      if (!id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ ID' });
      const repo = getTenantDS(sto_id).getRepository(EmployeeEntity);
      await repo.update({ id, sto_id }, { full_name, position, hire_date, termination_date, image });
      return res.json({ message: 'РЎРѕС‚СЂСѓРґРЅРёРє РѕР±РЅРѕРІР»С‘РЅ' });
    } catch (err) {
      logError('EmployeesController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё СЃРѕС‚СЂСѓРґРЅРёРєР°' });
    }
  }

  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const id = Number(req.query.id);
      if (!id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ ID' });
      const repo = getTenantDS(sto_id).getRepository(EmployeeEntity);
      await repo.delete({ id, sto_id });
      return res.json({ message: 'РЎРѕС‚СЂСѓРґРЅРёРє СѓРґР°Р»С‘РЅ' });
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СѓРґР°Р»РµРЅРёРё' }); }
  }
}

export default new EmployeesController();


