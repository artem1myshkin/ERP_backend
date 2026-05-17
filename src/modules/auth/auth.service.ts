import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { mainDataSource } from '../../database/main-data-source';
import { getTenantDS } from '../../database/main-data-source';
import { UserEntity } from '../../database/entities/User.entity';
import { STOEntity } from '../../database/entities/STO.entity';
import { logError } from '../../common/logging/app-logger';

const generateAccessToken = (id: number, roles: number, db_name: number): string => {
  const payload = { id, roles, db_name };
  return jwt.sign(payload, process.env.secret as string, { expiresIn: '30d' });
};

class AuthController {
  async login(req: Request, res: Response): Promise<Response> {
    try {
      const { login, password } = req.query as { login: string; password: string };
      if (!login || !password) {
        return res.status(400).json({ message: 'Нет логина или пароля' });
      }

      const userRepo = mainDataSource.getRepository(UserEntity);
      const user = await userRepo.findOneBy({ login });
      if (!user) {
        return res.status(400).json({ message: `Пользователь ${login} не найден` });
      }

      const isPassValid = bcrypt.compareSync(password, user.password);
      if (!isPassValid) {
        return res.status(400).json({ message: 'Введен неверный пароль или логин' });
      }

      const stoRepo = mainDataSource.getRepository(STOEntity);
      const sto = await stoRepo.findOneBy({ id: user.sto_id });
      if (!sto) {
        return res.status(400).json({ message: 'СТО не найдено' });
      }

      getTenantDS(user.sto_id);
      const token = generateAccessToken(user.id, user.role, user.sto_id);
      return res.json({ token });
    } catch (e) {
      logError('AuthController', 'Ошибка авторизации:', e);
      return res.status(400).json({ message: 'Login error' });
    }
  }

  async verify(req: Request, res: Response): Promise<Response> {
    try {
      const result = jwt.verify(req.query.token as string, process.env.secret as string) as any;
      getTenantDS(result.db_name);
      return res.status(200).json(result);
    } catch (err) {
      logError('AuthController', 'Ошибка верификации токена:', err);
      return res.status(501).json({ message: 'Токен не валиден' });
    }
  }
}

export default new AuthController();




