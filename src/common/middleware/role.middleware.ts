import { Request, Response, NextFunction } from 'express';
import { attachRequestContext } from './request-context';
import { logError } from '../logging/app-logger';

export default function roleMiddleware(roles: number[]) {
  return function (req: Request, res: Response, next: NextFunction) {
    if (req.method === 'OPTIONS') {
      return next();
    }
    try {
      const { roles: userRoles } = attachRequestContext(req);
      const hasRole = roles.some((role) => role === userRoles);
      if (!hasRole) return res.status(403).json({ message: 'У вас нет доступа' });

      next();
    } catch (e) {
      logError('RoleMiddleware', 'Ошибка авторизации:', e);
      return res.status(403).json({ message: 'Пользователь не авторизован' });
    }
  };
}


