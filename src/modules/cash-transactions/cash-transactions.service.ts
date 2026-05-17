import { Request, Response } from 'express';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { CashTransactionEntity } from '../../database/entities/CashTransaction.entity';
import { logError } from '../../common/logging/app-logger';


class CashTransactionsController {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const repo = getTenantDS(sto_id).getRepository(CashTransactionEntity);
      return res.json(await repo.find({ where: { sto_id } }));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё С‚СЂР°РЅР·Р°РєС†РёР№' }); }
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const userId = getRequestUserId(req);
      const ds = getTenantDS(sto_id);
      const { withdrawal, info } = req.body;
      const repo = ds.getRepository(CashTransactionEntity);
      const entry = repo.create({ sto_id, user_id: userId, withdrawal, info, withdrawal_date: new Date() });
      await repo.save(entry);
      return res.json({ message: 'РўСЂР°РЅР·Р°РєС†РёСЏ СЃРѕР·РґР°РЅР°' });
    } catch (err) {
      logError('CashTransactionsController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё С‚СЂР°РЅР·Р°РєС†РёРё' });
    }
  }
}

export default new CashTransactionsController();


