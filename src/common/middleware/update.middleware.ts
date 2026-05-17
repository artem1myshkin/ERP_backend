import _ from 'lodash';
import { Request, Response, NextFunction } from 'express';
import { attachRequestContext, getRequestTenantDataSource } from './request-context';
import { logError } from '../logging/app-logger';

const TABLE_ENTITY_MAP: Record<string, string> = {
  cars: 'CarEntity',
  car_costs: 'CarCostEntity',
  costs: 'CostEntity',
  details: 'DetailEntity',
};

export default function updateMiddleware(table: string) {
  return async function (req: Request, res: Response, next: NextFunction) {
    if (req.method === 'OPTIONS') {
      return next();
    }
    try {
      const { roles: userRole } = attachRequestContext(req);
      if (userRole !== 2) {
        return next();
      }

      const ds = getRequestTenantDataSource(req);
      const entityName = TABLE_ENTITY_MAP[table];
      if (!entityName) return next();

      const entityMeta = ds.entityMetadatas.find((m) => m.name === entityName);
      if (!entityMeta) return next();

      const repo = ds.getRepository(entityMeta.target as any);
      const id: number = req.body.id;
      const rows = await repo.findBy({ id } as any);
      const obj = _.maxBy(rows, 'version') as any;

      if (!obj) return next();

      let hasRole = false;
      if (obj.version === 1) {
        hasRole = true;
      } else {
        switch (table) {
          case 'cars': if (obj.price == null || obj.price === req.body.price) hasRole = true; break;
          case 'car_costs': if (obj.cost == null || obj.cost === req.body.cost) hasRole = true; break;
          case 'costs': if (obj.cost == null || obj.cost === req.body.cost) hasRole = true; break;
          case 'details': if (obj.price == null || obj.price === req.body.price) hasRole = true; break;
        }
      }

      if (!hasRole) return res.status(403).json({ message: 'У вас нет доступа к изменению' });

      next();
    } catch (e) {
      logError('UpdateMiddleware', 'Ошибка проверки прав на изменение:', e);
      return res.status(403).json({ message: 'Ошибка в изменении на уровне доступа' });
    }
  };
}


