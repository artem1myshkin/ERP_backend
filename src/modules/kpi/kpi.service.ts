import { Request, Response } from 'express';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { KpiEntity } from '../../database/entities/Kpi.entity';
import { logError } from '../../common/logging/app-logger';


class Kpi {
  async getAll(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const repo = getTenantDS(sto_id).getRepository(KpiEntity);
      return res.json(await repo.find({ where: { sto_id } }));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё KPI' }); }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { id, kpi } = req.body;
      const repo = ds.getRepository(KpiEntity);
      await repo.update({ id: Number(id), sto_id }, { kpi: Number(kpi) });
      return res.json({ message: 'KPI РѕР±РЅРѕРІР»С‘РЅ' });
    } catch (err) {
      logError('KpiController', 'Unhandled error', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РѕР±РЅРѕРІР»РµРЅРёРё KPI' });
    }
  }
}

export default new Kpi();


