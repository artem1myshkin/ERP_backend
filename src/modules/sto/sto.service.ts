import { Request, Response } from 'express';
import { mainDataSource } from '../../database/main-data-source';
import { provisionTenantDB } from '../../database/main-data-source';
import { STOEntity } from '../../database/entities/STO.entity';
import { logError } from '../../common/logging/app-logger';

function formatDate(sub_date: string): string {
  return new Date(sub_date).toISOString().split('T')[0];
}

class STOController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const repo = mainDataSource.getRepository(STOEntity);
      return res.json(await repo.find());
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РЎРўРћ' });
    }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const { name, contacts, INN, OGRNIP, post_index, address, website, db_name, sub_date, logo_id, hour_price, paint_k, repair_k } = req.body;

      const repo = mainDataSource.getRepository(STOEntity);
      const sto = repo.create({ name, contacts, INN, OGRNIP, post_index, address, website, db_name, sub_date, logo_id, hour_price, paint_k, repair_k });
      await repo.save(sto);
      await provisionTenantDB(sto.id);
      return res.json({ message: 'РЎРўРћ СѓСЃРїРµС€РЅРѕ СЃРѕР·РґР°РЅРѕ', sto });
    } catch (err: any) {
      logError('StoController', 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё РЎРўРћ:', err);
      return res.status(500).json({ message: `РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё STO: ${err.message}` });
    }
  }

  async getById(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.query.id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ ID РЎРўРћ' });
      const repo = mainDataSource.getRepository(STOEntity);
      return res.json(await repo.findOneBy({ id: Number(req.query.id) }));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РЎРўРћ РїРѕ ID' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.body.id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ ID РЎРўРћ' });
      const { id, name, contacts, INN, OGRNIP, post_index, address, website, db_name, sub_date, logo_id, hour_price, paint_k, repair_k } = req.body;
      const repo = mainDataSource.getRepository(STOEntity);
      await repo.update(id, {
        name, contacts, INN, OGRNIP, post_index, address, website, db_name,
        sub_date: sub_date ? formatDate(sub_date) : null,
        logo_id, hour_price, paint_k, repair_k,
      });
      return res.json({ message: 'РЎРўРћ РѕР±РЅРѕРІР»РµРЅРѕ' });
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё РЎРўРћ' });
    }
  }

  async getByDbName(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.query.db_id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅРѕ РёРјСЏ Р‘Р”' });
      const repo = mainDataSource.getRepository(STOEntity);
      return res.json(await repo.findOneBy({ db_name: req.query.db_id as string }));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РЎРўРћ РїРѕ РёРјРµРЅРё Р‘Р”' });
    }
  }

  async getByName(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.query.name) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅРѕ РёРјСЏ РЎРўРћ' });
      const repo = mainDataSource.getRepository(STOEntity);
      return res.json(await repo.findOneBy({ name: req.query.name as string }));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РЎРўРћ РїРѕ РёРјРµРЅРё' });
    }
  }
}

export default new STOController();

