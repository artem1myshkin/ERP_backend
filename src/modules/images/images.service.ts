import { Request, Response } from 'express';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId } from '../../common/middleware/request-context';
import { ImageEntity } from '../../database/entities/Image.entity';
import { logError } from '../../common/logging/app-logger';
import { imageKey, uploadImage, getImageBuffer, deleteImage } from './minio.service';


class ImagesController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const repo = getTenantDS(sto_id).getRepository(ImageEntity);
      return res.json(await repo.find({ where: { sto_id } }));
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё С„РѕС‚РѕРіСЂР°С„РёР№' });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const sto_id = getRequestStoId(req);
      const id = Number(req.query.id);
      const repo = getTenantDS(sto_id).getRepository(ImageEntity);
      const image = await repo.findOneBy({ id, sto_id });
      if (!image || !image.key) {
        res.status(404).json({ message: 'Р¤РѕС‚РѕРіСЂР°С„РёСЏ РЅРµ РЅР°Р№РґРµРЅР°' });
        return;
      }
      const buffer = await getImageBuffer(image.key);
      res.setHeader('Content-Type', image.mime!);
      res.send(buffer);
    } catch (err) {
      res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё С„РѕС‚РѕРіСЂР°С„РёРё' });
    }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const file = req.file;
      if (!file) return res.status(400).json({ message: 'Р¤Р°Р№Р» РЅРµ Р·Р°РіСЂСѓР¶РµРЅ' });
      const repo = ds.getRepository(ImageEntity);
      const last = await repo.find({ where: { sto_id }, order: { id: 'DESC' } as any, take: 1 });
      const id = last.length === 0 ? 1 : last[0].id + 1;
      const key = imageKey(sto_id, id);
      await uploadImage(key, file.buffer, file.mimetype);
      await repo.save({ id, sto_id, key, mime: file.mimetype });
      return res.json({ message: 'Р¤РѕС‚РѕРіСЂР°С„РёСЏ СЃРѕР·РґР°РЅР°', id });
    } catch (err) {
      logError('ImagesController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё С„РѕС‚РѕРіСЂР°С„РёРё' });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const id = Number(req.query.id);
      const file = req.file;
      if (!file) return res.status(400).json({ message: 'Р¤Р°Р№Р» РЅРµ Р·Р°РіСЂСѓР¶РµРЅ' });
      const key = imageKey(sto_id, id);
      await uploadImage(key, file.buffer, file.mimetype);
      const repo = ds.getRepository(ImageEntity);
      await repo.update({ id, sto_id }, { key, mime: file.mimetype });
      return res.json({ message: 'Р¤РѕС‚РѕРіСЂР°С„РёСЏ РѕР±РЅРѕРІР»РµРЅР°' });
    } catch (err) {
      logError('ImagesController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё С„РѕС‚РѕРіСЂР°С„РёРё' });
    }
  }

  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const id = Number(req.query.id);
      if (!id) return res.status(400).json({ message: 'РќРµ СѓРєР°Р·Р°РЅ id' });
      const key = imageKey(sto_id, id);
      await deleteImage(key);
      await getTenantDS(sto_id).getRepository(ImageEntity).delete({ id, sto_id });
      return res.json({ message: 'Р¤РѕС‚РѕРіСЂР°С„РёСЏ СѓРґР°Р»РµРЅР°' });
    } catch (err) {
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СѓРґР°Р»РµРЅРёРё С„РѕС‚РѕРіСЂР°С„РёРё' });
    }
  }
}

export default new ImagesController();


