export {};

function createResponse(): any {
  return {
    status: jest.fn(function status(this: any) {
      return this;
    }),
    json: jest.fn(function json(this: any, payload: unknown) {
      return payload;
    }),
  };
}

describe('usersController', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('getAll returns all users', async () => {
    const repo = {
      find: jest.fn().mockResolvedValue([{ id: 1 }, { id: 2 }]),
    };

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(),
    }));
    jest.doMock('bcryptjs', () => ({
      hashSync: jest.fn(),
    }));

    const controller = require('../../src/modules/users/users.service').default;
    const res = createResponse();

    await controller.getAll({}, res);

    expect(repo.find).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith([{ id: 1 }, { id: 2 }]);
  });

  test('getByClientId validates input and queries by sto_id', async () => {
    const repo = {
      findBy: jest.fn().mockResolvedValue([{ id: 3, sto_id: 7 }]),
    };

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(),
    }));
    jest.doMock('bcryptjs', () => ({
      hashSync: jest.fn(),
    }));

    const controller = require('../../src/modules/users/users.service').default;
    const invalidRes = createResponse();
    const res = createResponse();

    await controller.getByClientId({ query: {} }, invalidRes);
    await controller.getByClientId({ query: { id: '7' } }, res);

    expect(invalidRes.status).toHaveBeenCalledWith(400);
    expect(repo.findBy).toHaveBeenCalledWith({ sto_id: 7 });
    expect(res.json).toHaveBeenCalledWith([{ id: 3, sto_id: 7 }]);
  });

  test('getSTO returns sto id from request context', async () => {
    const getRequestStoId = jest.fn(() => 12);

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn() },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId,
    }));
    jest.doMock('bcryptjs', () => ({
      hashSync: jest.fn(),
    }));

    const controller = require('../../src/modules/users/users.service').default;
    const res = createResponse();

    await controller.getSTO({ auth: { db_name: 12 } }, res);

    expect(getRequestStoId).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ sto_id: 12 });
  });

  test('getById validates input and returns a single user', async () => {
    const repo = {
      findOneBy: jest.fn().mockResolvedValue({ id: 5, login: 'user' }),
    };

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(),
    }));
    jest.doMock('bcryptjs', () => ({
      hashSync: jest.fn(),
    }));

    const controller = require('../../src/modules/users/users.service').default;
    const invalidRes = createResponse();
    const res = createResponse();

    await controller.getById({ query: {} }, invalidRes);
    await controller.getById({ query: { id: '5' } }, res);

    expect(invalidRes.status).toHaveBeenCalledWith(400);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id: 5 });
    expect(res.json).toHaveBeenCalledWith({ id: 5, login: 'user' });
  });

  test('getByLogin validates input and queries by login', async () => {
    const repo = {
      findOneBy: jest.fn().mockResolvedValue({ id: 2, login: 'admin' }),
    };

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(),
    }));
    jest.doMock('bcryptjs', () => ({
      hashSync: jest.fn(),
    }));

    const controller = require('../../src/modules/users/users.service').default;
    const invalidRes = createResponse();
    const res = createResponse();

    await controller.getByLogin({ query: {} }, invalidRes);
    await controller.getByLogin({ query: { login: 'admin' } }, res);

    expect(invalidRes.status).toHaveBeenCalledWith(400);
    expect(repo.findOneBy).toHaveBeenCalledWith({ login: 'admin' });
    expect(res.json).toHaveBeenCalledWith({ id: 2, login: 'admin' });
  });

  test('getByName validates input and queries by name plus sto', async () => {
    const repo = {
      findBy: jest.fn().mockResolvedValue([{ id: 4, name: 'Alex', sto_id: 3 }]),
    };

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(),
    }));
    jest.doMock('bcryptjs', () => ({
      hashSync: jest.fn(),
    }));

    const controller = require('../../src/modules/users/users.service').default;
    const invalidRes = createResponse();
    const res = createResponse();

    await controller.getByName({ query: { name: 'Alex' } }, invalidRes);
    await controller.getByName({ query: { name: 'Alex', sto_id: '3' } }, res);

    expect(invalidRes.status).toHaveBeenCalledWith(400);
    expect(repo.findBy).toHaveBeenCalledWith({ name: 'Alex', sto_id: 3 });
    expect(res.json).toHaveBeenCalledWith([{ id: 4, name: 'Alex', sto_id: 3 }]);
  });

  test('getByRole validates input and queries by role plus sto', async () => {
    const repo = {
      findBy: jest.fn().mockResolvedValue([{ id: 9, role: 2, sto_id: 3 }]),
    };

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(),
    }));
    jest.doMock('bcryptjs', () => ({
      hashSync: jest.fn(),
    }));

    const controller = require('../../src/modules/users/users.service').default;
    const invalidRes = createResponse();
    const res = createResponse();

    await controller.getByRole({ query: { role: '2' } }, invalidRes);
    await controller.getByRole({ query: { role: '2', sto_id: '3' } }, res);

    expect(invalidRes.status).toHaveBeenCalledWith(400);
    expect(repo.findBy).toHaveBeenCalledWith({ role: 2, sto_id: 3 });
    expect(res.json).toHaveBeenCalledWith([{ id: 9, role: 2, sto_id: 3 }]);
  });

  test('create hashes password and saves user', async () => {
    const create = jest.fn((payload) => payload);
    const save = jest.fn().mockResolvedValue(undefined);
    const hashSync = jest.fn(() => 'hashed-pass');
    const repo = { create, save };

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(),
    }));
    jest.doMock('bcryptjs', () => ({
      hashSync,
    }));

    const controller = require('../../src/modules/users/users.service').default;
    const res = createResponse();

    await controller.create({
      body: { login: 'admin', password: '1234', role: 1, name: 'Admin', sto_id: 5 },
    }, res);

    expect(hashSync).toHaveBeenCalledWith('1234', 7);
    expect(create).toHaveBeenCalledWith({
      login: 'admin',
      password: 'hashed-pass',
      role: 1,
      name: 'Admin',
      sto_id: 5,
    });
    expect(save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ message: 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ СЃРѕР·РґР°РЅ' });
  });

  test('update validates id, hashes password and updates user', async () => {
    const update = jest.fn().mockResolvedValue(undefined);
    const hashSync = jest.fn(() => 'hashed-pass');
    const repo = { update };

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(),
    }));
    jest.doMock('bcryptjs', () => ({
      hashSync,
    }));

    const controller = require('../../src/modules/users/users.service').default;
    const invalidRes = createResponse();
    const res = createResponse();

    await controller.update({ body: { login: 'admin' } }, invalidRes);
    await controller.update({
      body: { id: 8, login: 'admin', password: '1234', role: 2, name: 'Boss', sto_id: 6 },
    }, res);

    expect(invalidRes.status).toHaveBeenCalledWith(400);
    expect(hashSync).toHaveBeenCalledWith('1234', 7);
    expect(update).toHaveBeenCalledWith(8, {
      login: 'admin',
      password: 'hashed-pass',
      role: 2,
      name: 'Boss',
      sto_id: 6,
    });
    expect(res.json).toHaveBeenCalledWith({ message: 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ РѕР±РЅРѕРІР»С‘РЅ' });
  });

  test('delete validates id and removes user', async () => {
    const repo = {
      delete: jest.fn().mockResolvedValue(undefined),
    };

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(),
    }));
    jest.doMock('bcryptjs', () => ({
      hashSync: jest.fn(),
    }));

    const controller = require('../../src/modules/users/users.service').default;
    const invalidRes = createResponse();
    const res = createResponse();

    await controller.delete({ query: {} }, invalidRes);
    await controller.delete({ query: { id: '11' } }, res);

    expect(invalidRes.status).toHaveBeenCalledWith(400);
    expect(repo.delete).toHaveBeenCalledWith(11);
    expect(res.json).toHaveBeenCalledWith({ message: 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ СѓРґР°Р»С‘РЅ' });
  });
});


