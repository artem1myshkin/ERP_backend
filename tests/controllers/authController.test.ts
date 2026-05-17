export {};

function createResponse(): any {
  return {
    status: jest.fn(function status() {
      return this;
    }),
    json: jest.fn(function json(payload) {
      return payload;
    }),
  };
}

describe('authController', () => {
  beforeEach(() => {
    jest.resetModules();
    process.env.secret = 'test-secret';
  });

  test('login returns a token when credentials are valid and tenant datasource exists', async () => {
    const userRepo = {
      findOneBy: jest.fn().mockResolvedValue({ id: 7, password: 'hash', role: 1, sto_id: 3 }),
    };
    const stoRepo = {
      findOneBy: jest.fn().mockResolvedValue({ id: 3, db_name: 'tenant_three' }),
    };
    const getRepository = jest
      .fn()
      .mockReturnValueOnce(userRepo)
      .mockReturnValueOnce(stoRepo);
    const getTenantDS = jest.fn(() => ({ id: 'tenant-ds' }));
    const compareSync = jest.fn(() => true);
    const sign = jest.fn(() => 'signed-token');

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository },
      getTenantDS,
    }));
    jest.doMock('bcryptjs', () => ({
      compareSync,
    }));
    jest.doMock('jsonwebtoken', () => ({
      sign,
      verify: jest.fn(),
    }));

    const authController = require('../../src/modules/auth/auth.service').default;
    const res = createResponse();

    await authController.login({ query: { login: 'admin', password: '1234' } }, res);

    expect(compareSync).toHaveBeenCalledWith('1234', 'hash');
    expect(getTenantDS).toHaveBeenCalledWith(3);
    expect(sign).toHaveBeenCalledWith({ id: 7, roles: 1, db_name: 3 }, 'test-secret', { expiresIn: '30d' });
    expect(res.json).toHaveBeenCalledWith({ token: 'signed-token' });
  });

  test('verify checks jwt and tenant datasource without session state', async () => {
    const getTenantDS = jest.fn(() => ({ id: 'tenant-ds' }));
    const verify = jest.fn(() => ({ id: 7, db_name: 3 }));

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn() },
      getTenantDS,
    }));
    jest.doMock('bcryptjs', () => ({
      compareSync: jest.fn(),
    }));
    jest.doMock('jsonwebtoken', () => ({
      sign: jest.fn(),
      verify,
    }));

    const authController = require('../../src/modules/auth/auth.service').default;
    const res = createResponse();

    await authController.verify({ query: { token: 'jwt-token' } }, res);

    expect(verify).toHaveBeenCalledWith('jwt-token', 'test-secret');
    expect(getTenantDS).toHaveBeenCalledWith(3);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ id: 7, db_name: 3 });
  });
});





