import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { mainDataSource } from '../../database/main-data-source';
import { getRequestStoId } from '../../common/middleware/request-context';
import { UserEntity } from '../../database/entities/User.entity';

class UsersController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const repo = mainDataSource.getRepository(UserEntity);
      return res.json(await repo.find());
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РїРѕР»СЊР·РѕРІР°С‚РµР»РµР№' });
    }
  }

  async getByClientId(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.query.id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ ID Р°РІС‚РѕСЃРµСЂРІРёСЃР°' });
      const repo = mainDataSource.getRepository(UserEntity);
      return res.json(await repo.findBy({ sto_id: Number(req.query.id) }));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РїРѕР»СЊР·РѕРІР°С‚РµР»РµР№ РїРѕ ID Р°РІС‚РѕСЃРµСЂРІРёСЃР°' });
    }
  }

  async getSTO(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      return res.json({ sto_id });
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РЎРўРћ РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ' });
    }
  }

  async getById(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.query.id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ ID РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ' });
      const repo = mainDataSource.getRepository(UserEntity);
      return res.json(await repo.findOneBy({ id: Number(req.query.id) }));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ РїРѕ ID' });
    }
  }

  async getByLogin(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.query.login) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ Р»РѕРіРёРЅ РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ' });
      const repo = mainDataSource.getRepository(UserEntity);
      return res.json(await repo.findOneBy({ login: req.query.login as string }));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ РїРѕ Р»РѕРіРёРЅСѓ' });
    }
  }

  async getByName(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.query.name || !req.query.sto_id) {
        return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅРѕ РёРјСЏ РёР»Рё id Р°РІС‚РѕСЃРµСЂРІРёСЃР°' });
      }
      const repo = mainDataSource.getRepository(UserEntity);
      return res.json(await repo.findBy({ name: req.query.name as string, sto_id: Number(req.query.sto_id) }));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ РїРѕ РёРјРµРЅРё' });
    }
  }

  async getByRole(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.query.role || !req.query.sto_id) {
        return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅР° СЂРѕР»СЊ РёР»Рё id Р°РІС‚РѕСЃРµСЂРІРёСЃР°' });
      }
      const repo = mainDataSource.getRepository(UserEntity);
      return res.json(await repo.findBy({ role: Number(req.query.role), sto_id: Number(req.query.sto_id) }));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ РїРѕ СЂРѕР»Рё' });
    }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const { login, password, role, name, sto_id } = req.body;
      const hashed = bcrypt.hashSync(password, 7);
      const repo = mainDataSource.getRepository(UserEntity);
      const user = repo.create({ login, password: hashed, role, name, sto_id });
      await repo.save(user);
      return res.json({ message: 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ СЃРѕР·РґР°РЅ' });
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const { id, login, password, role, name, sto_id } = req.body;
      if (!id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ ID' });
      const hashed = bcrypt.hashSync(password, 7);
      const repo = mainDataSource.getRepository(UserEntity);
      await repo.update(id, { login, password: hashed, role, name, sto_id });
      return res.json({ message: 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ РѕР±РЅРѕРІР»С‘РЅ' });
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ' });
    }
  }

  async delete(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.query.id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ ID' });
      const repo = mainDataSource.getRepository(UserEntity);
      await repo.delete(Number(req.query.id));
      return res.json({ message: 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ СѓРґР°Р»С‘РЅ' });
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СѓРґР°Р»РµРЅРёРё РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ' });
    }
  }
}

export default new UsersController();



