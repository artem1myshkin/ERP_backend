export {};

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

function createRes(): any {
  return {
    status: jest.fn(function () { return this; }),
    json: jest.fn(function (p) { return p; }),
  };
}

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// AUTH CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('AuthController', () => {
  beforeEach(() => jest.resetModules());

  function mockMain(user: any, sto: any) {
    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: {
        getRepository: jest.fn((entity: any) =>
          entity.name === 'UserEntity'
            ? { findOneBy: jest.fn().mockResolvedValue(user) }
            : { findOneBy: jest.fn().mockResolvedValue(sto) }
        ),
      },
      getTenantDS: jest.fn(),
      initializeTenantDataSource: jest.fn(),
    }));
  }

  function mockTenant() {
    // no-op — merged into mockMain
  }

  function load() { return require('../../src/modules/auth/auth.service.ts').default; }

  test('login returns 400 when login or password missing', async () => {
    mockMain(null, null);
    mockTenant();
    const ctrl = load();
    const res = createRes();
    await ctrl.login({ query: { login: '', password: '' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('login returns 400 when user not found', async () => {
    mockMain(null, null);
    mockTenant();
    const ctrl = load();
    const res = createRes();
    await ctrl.login({ query: { login: 'admin', password: '123' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringContaining('admin') }));
  });

  test('login returns 400 when password invalid', async () => {
    const hash = bcrypt.hashSync('correct', 7);
    const user = { id: 1, login: 'admin', password: hash, role: 0, sto_id: 1 };
    mockMain(user, { id: 1, db_name: 'sto_db' });
    mockTenant();
    const ctrl = load();
    const res = createRes();
    await ctrl.login({ query: { login: 'admin', password: 'wrong' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('login returns 400 when STO not found', async () => {
    const hash = bcrypt.hashSync('pass', 7);
    const user = { id: 1, login: 'admin', password: hash, role: 0, sto_id: 1 };
    mockMain(user, null);
    mockTenant();
    const ctrl = load();
    const res = createRes();
    await ctrl.login({ query: { login: 'admin', password: 'pass' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('login returns token on valid credentials', async () => {
    const hash = bcrypt.hashSync('pass', 7);
    const user = { id: 1, login: 'admin', password: hash, role: 0, sto_id: 1 };
    const sto = { id: 1, db_name: 'sto_db' };
    mockMain(user, sto);
    mockTenant();
    process.env.secret = 'testsecret';
    const ctrl = load();
    const res = createRes();
    await ctrl.login({ query: { login: 'admin', password: 'pass' } }, res);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ token: expect.any(String) }));
  });

  test('verify returns 200 on valid token', async () => {
    mockMain(null, null);
    mockTenant();
    process.env.secret = 'testsecret';
    const token = jwt.sign({ id: 1, roles: 0, db_name: 1 }, 'testsecret', { expiresIn: '1d' });
    const ctrl = load();
    const res = createRes();
    await ctrl.verify({ query: { token } }, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('verify returns 501 on invalid token', async () => {
    mockMain(null, null);
    mockTenant();
    process.env.secret = 'testsecret';
    const ctrl = load();
    const res = createRes();
    await ctrl.verify({ query: { token: 'bad.token.here' } }, res);
    expect(res.status).toHaveBeenCalledWith(501);
  });

  test('login returns 400 on db error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: {
        getRepository: jest.fn(() => ({ findOneBy: jest.fn().mockRejectedValue(new Error('db fail')) })),
      },
      getTenantDS: jest.fn(),
    }));
    const ctrl = load();
    const res = createRes();
    await ctrl.login({ query: { login: 'admin', password: 'pass' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// USERS CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('UsersController', () => {
  beforeEach(() => jest.resetModules());

  function mockMain(repo: any) {
    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 1),
      getRequestUserId: jest.fn(() => 1),
    }));
  }

  function load() { return require('../../src/modules/users/users.service.ts').default; }

  test('getAll returns all users', async () => {
    const find = jest.fn().mockResolvedValue([{ id: 1, name: 'Admin' }]);
    mockMain({ find });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.json).toHaveBeenCalledWith([{ id: 1, name: 'Admin' }]);
  });

  test('getAll returns 500 on error', async () => {
    mockMain({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByClientId returns 400 when id missing', async () => {
    mockMain({});
    const res = createRes();
    await load().getByClientId({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByClientId returns users by sto_id', async () => {
    const findBy = jest.fn().mockResolvedValue([{ id: 1 }]);
    mockMain({ findBy });
    const res = createRes();
    await load().getByClientId({ query: { id: '1' } }, res);
    expect(findBy).toHaveBeenCalledWith({ sto_id: 1 });
  });

  test('getByClientId returns 500 on error', async () => {
    mockMain({ findBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getByClientId({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getSTO returns sto_id', async () => {
    mockMain({});
    const res = createRes();
    await load().getSTO({}, res);
    expect(res.json).toHaveBeenCalledWith({ sto_id: 1 });
  });

  test('getSTO returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ mainDataSource: { getRepository: jest.fn() } }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => { throw new Error(); }) }));
    const res = createRes();
    await load().getSTO({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getById returns 400 when id missing', async () => {
    mockMain({});
    const res = createRes();
    await load().getById({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getById returns user by id', async () => {
    const findOneBy = jest.fn().mockResolvedValue({ id: 3, name: 'Р’Р°СЃСЏ' });
    mockMain({ findOneBy });
    const res = createRes();
    await load().getById({ query: { id: '3' } }, res);
    expect(res.json).toHaveBeenCalledWith({ id: 3, name: 'Р’Р°СЃСЏ' });
  });

  test('getById returns 500 on error', async () => {
    mockMain({ findOneBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByLogin returns 400 when login missing', async () => {
    mockMain({});
    const res = createRes();
    await load().getByLogin({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByLogin returns user', async () => {
    const findOneBy = jest.fn().mockResolvedValue({ login: 'ivan' });
    mockMain({ findOneBy });
    const res = createRes();
    await load().getByLogin({ query: { login: 'ivan' } }, res);
    expect(res.json).toHaveBeenCalledWith({ login: 'ivan' });
  });

  test('getByLogin returns 500 on error', async () => {
    mockMain({ findOneBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getByLogin({ query: { login: 'admin' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByName returns 400 when params missing', async () => {
    mockMain({});
    const res = createRes();
    await load().getByName({ query: { name: 'Ivan' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByName returns users', async () => {
    const findBy = jest.fn().mockResolvedValue([{ name: 'Ivan' }]);
    mockMain({ findBy });
    const res = createRes();
    await load().getByName({ query: { name: 'Ivan', sto_id: '1' } }, res);
    expect(findBy).toHaveBeenCalledWith({ name: 'Ivan', sto_id: 1 });
  });

  test('getByName returns 500 on error', async () => {
    mockMain({ findBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getByName({ query: { name: 'Ivan', sto_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByRole returns 400 when params missing', async () => {
    mockMain({});
    const res = createRes();
    await load().getByRole({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByRole returns users by role', async () => {
    const findBy = jest.fn().mockResolvedValue([{ role: 1 }]);
    mockMain({ findBy });
    const res = createRes();
    await load().getByRole({ query: { role: '1', sto_id: '2' } }, res);
    expect(findBy).toHaveBeenCalledWith({ role: 1, sto_id: 2 });
  });

  test('getByRole returns 500 on error', async () => {
    mockMain({ findBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getByRole({ query: { role: '1', sto_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('create hashes password and saves user', async () => {
    const create = jest.fn((p) => p);
    const save = jest.fn().mockResolvedValue(undefined);
    mockMain({ create, save });
    const res = createRes();
    await load().create({ body: { login: 'admin', password: 'pass', role: 0, name: 'Admin', sto_id: 1 } }, res);
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ login: 'admin' }));
    const savedArg = create.mock.calls[0][0];
    expect(bcrypt.compareSync('pass', savedArg.password)).toBe(true);
    expect(res.json).toHaveBeenCalledWith({ message: 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ СЃРѕР·РґР°РЅ' });
  });

  test('create returns 500 on error', async () => {
    mockMain({ create: jest.fn(() => { throw new Error(); }), save: jest.fn() });
    const res = createRes();
    await load().create({ body: { login: 'admin', password: 'pass' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update returns 400 when id missing', async () => {
    mockMain({ update: jest.fn() });
    const res = createRes();
    await load().update({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('update hashes password and updates user', async () => {
    const update = jest.fn().mockResolvedValue(undefined);
    mockMain({ update });
    const res = createRes();
    await load().update({ body: { id: 2, login: 'user', password: 'newpass', role: 1, name: 'User', sto_id: 1 } }, res);
    const updateArg = update.mock.calls[0][1];
    expect(bcrypt.compareSync('newpass', updateArg.password)).toBe(true);
    expect(res.json).toHaveBeenCalledWith({ message: 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ РѕР±РЅРѕРІР»С‘РЅ' });
  });

  test('update returns 500 on error', async () => {
    mockMain({ update: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().update({ body: { id: 1, password: 'x' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('delete returns 400 when id missing', async () => {
    mockMain({});
    const res = createRes();
    await load().delete({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('delete removes user', async () => {
    const deleteFn = jest.fn().mockResolvedValue(undefined);
    mockMain({ delete: deleteFn });
    const res = createRes();
    await load().delete({ query: { id: '5' } }, res);
    expect(deleteFn).toHaveBeenCalledWith(5);
    expect(res.json).toHaveBeenCalledWith({ message: 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ СѓРґР°Р»С‘РЅ' });
  });

  test('delete returns 500 on error', async () => {
    mockMain({ delete: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().delete({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// STO CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('STOController', () => {
  beforeEach(() => jest.resetModules());

  function mockMain(repo: any) {
    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository: jest.fn(() => repo) },
      provisionTenantDB: jest.fn().mockResolvedValue(undefined),
      initializeTenantDataSource: jest.fn().mockResolvedValue(undefined),
    }));
  }

  function load() { return require('../../src/modules/sto/sto.service.ts').default; }

  test('getAll returns all STO', async () => {
    const find = jest.fn().mockResolvedValue([{ id: 1, name: 'РЎРўРћ 1' }]);
    mockMain({ find });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.json).toHaveBeenCalledWith([{ id: 1, name: 'РЎРўРћ 1' }]);
  });

  test('getAll returns 500 on error', async () => {
    mockMain({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getById returns 400 when id missing', async () => {
    mockMain({});
    const res = createRes();
    await load().getById({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getById returns STO by id', async () => {
    const findOneBy = jest.fn().mockResolvedValue({ id: 2, name: 'РЎРўРћ' });
    mockMain({ findOneBy });
    const res = createRes();
    await load().getById({ query: { id: '2' } }, res);
    expect(res.json).toHaveBeenCalledWith({ id: 2, name: 'РЎРўРћ' });
  });

  test('getById returns 500 on error', async () => {
    mockMain({ findOneBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByDbName returns 400 when db_id missing', async () => {
    mockMain({});
    const res = createRes();
    await load().getByDbName({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByDbName returns STO', async () => {
    const findOneBy = jest.fn().mockResolvedValue({ db_name: 'sto_db' });
    mockMain({ findOneBy });
    const res = createRes();
    await load().getByDbName({ query: { db_id: 'sto_db' } }, res);
    expect(findOneBy).toHaveBeenCalledWith({ db_name: 'sto_db' });
  });

  test('getByDbName returns 500 on error', async () => {
    mockMain({ findOneBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getByDbName({ query: { db_id: 'x' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByName returns 400 when name missing', async () => {
    mockMain({});
    const res = createRes();
    await load().getByName({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByName returns STO', async () => {
    const findOneBy = jest.fn().mockResolvedValue({ name: 'РђРІС‚Рѕ' });
    mockMain({ findOneBy });
    const res = createRes();
    await load().getByName({ query: { name: 'РђРІС‚Рѕ' } }, res);
    expect(res.json).toHaveBeenCalledWith({ name: 'РђРІС‚Рѕ' });
  });

  test('getByName returns 500 on error', async () => {
    mockMain({ findOneBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getByName({ query: { name: 'x' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('create provisions DB and saves STO', async () => {
    const savedSto = { id: 5, name: 'РќРѕРІРѕРµ РЎРўРћ', db_name: 'new_db' };
    const create = jest.fn((p) => savedSto);
    const save = jest.fn().mockResolvedValue(savedSto);
    const provisionTenantDB = jest.fn().mockResolvedValue(undefined);
    jest.doMock('../../src/database/main-data-source', () => ({ mainDataSource: { getRepository: jest.fn(() => ({ create, save })) }, provisionTenantDB }));
    const res = createRes();
    await load().create({ body: { db_name: 'new_db', name: 'РќРѕРІРѕРµ РЎРўРћ' } }, res);
    expect(save).toHaveBeenCalled();
    expect(provisionTenantDB).toHaveBeenCalledWith(5);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringContaining('РЎРўРћ') }));
  });

  test('create returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ mainDataSource: { getRepository: jest.fn(() => ({ create: jest.fn((p) => p), save: jest.fn().mockRejectedValue(new Error('fail')) })) }, provisionTenantDB: jest.fn() }));
    const res = createRes();
    await load().create({ body: { name: 'x' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update returns 400 when id missing', async () => {
    mockMain({});
    const res = createRes();
    await load().update({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('update updates STO record', async () => {
    const update = jest.fn().mockResolvedValue(undefined);
    mockMain({ update });
    const res = createRes();
    await load().update({ body: { id: 3, name: 'РћР±РЅРѕРІР»РµРЅРѕ', sub_date: '2026-01-01T00:00:00.000Z' } }, res);
    expect(update).toHaveBeenCalledWith(3, expect.objectContaining({ name: 'РћР±РЅРѕРІР»РµРЅРѕ', sub_date: '2026-01-01' }));
    expect(res.json).toHaveBeenCalledWith({ message: 'РЎРўРћ РѕР±РЅРѕРІР»РµРЅРѕ' });
  });

  test('update with null sub_date sets null', async () => {
    const update = jest.fn().mockResolvedValue(undefined);
    mockMain({ update });
    const res = createRes();
    await load().update({ body: { id: 1, sub_date: null } }, res);
    const arg = update.mock.calls[0][1];
    expect(arg.sub_date).toBeNull();
  });

  test('update returns 500 on error', async () => {
    mockMain({ update: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().update({ body: { id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// EMPLOYEES CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('EmployeesController', () => {
  beforeEach(() => jest.resetModules());

  function mockDeps(repo: any) {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 1) }));
  }

  function load() { return require('../../src/modules/employees/employees.service.ts').default; }

  const EMP = (o: any = {}) => ({ id: 1, full_name: 'РРІР°РЅ', position: 'РњР°Р»СЏСЂ', termination_date: null, hire_date: '2020-01-01', ...o });

  test('getAll returns active (non-terminated) employees', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([EMP(), EMP({ id: 2, termination_date: '2025-01-01' })]) });
    const res = createRes();
    await load().getAll({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  test('getAll returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getWorkers returns only worker positions', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([
      EMP({ position: 'РњР°Р»СЏСЂ' }),
      EMP({ id: 2, position: 'РЎР»РµСЃР°СЂСЊ' }),
      EMP({ id: 3, position: 'Р”РёСЂРµРєС‚РѕСЂ' }),
      EMP({ id: 4, position: 'Р РёС…С‚РѕРІС‰РёРє' }),
    ]) });
    const res = createRes();
    await load().getWorkers({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(3);
    expect(result.map((e: any) => e.position)).not.toContain('Р”РёСЂРµРєС‚РѕСЂ');
  });

  test('getWorkers returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getWorkers({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getMaxId returns count of active employees', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([EMP(), EMP({ id: 2 })]) });
    const res = createRes();
    await load().getMaxId({}, res);
    expect(res.json).toHaveBeenCalledWith(2);
  });

  test('getMaxId returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getMaxId({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getAllPagination slices active employees', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([1,2,3,4,5].map((id) => EMP({ id }))) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '4', size: '2' } }, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe(3);
  });

  test('getAllPagination returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '2', size: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getById returns employee', async () => {
    const findOneBy = jest.fn().mockResolvedValue(EMP({ id: 3 }));
    mockDeps({ find: jest.fn().mockResolvedValue([]), findOneBy });
    const res = createRes();
    await load().getById({ query: { id: '3' } }, res);
    expect(findOneBy).toHaveBeenCalledWith({ id: 3, sto_id: 1 });
  });

  test('getById returns not-found message when employee missing', async () => {
    const findOneBy = jest.fn().mockResolvedValue(null);
    mockDeps({ find: jest.fn().mockResolvedValue([]), findOneBy });
    const res = createRes();
    await load().getById({ query: { id: '99' } }, res);
    expect(res.json).toHaveBeenCalledWith({ message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
  });

  test('getById returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), findOneBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('create returns 400 when required fields missing', async () => {
    mockDeps({ create: jest.fn(), save: jest.fn() });
    const res = createRes();
    await load().create({ body: { full_name: 'РРІР°РЅ' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('create saves employee', async () => {
    const create = jest.fn((p) => p);
    const save = jest.fn().mockResolvedValue(undefined);
    mockDeps({ find: jest.fn().mockResolvedValue([]), create, save });
    const res = createRes();
    await load().create({ body: { full_name: 'РРІР°РЅ', position: 'РњР°Р»СЏСЂ', hire_date: '2022-01-01' } }, res);
    expect(save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ message: 'РЎРѕС‚СЂСѓРґРЅРёРє СЃРѕР·РґР°РЅ' });
  });

  test('create returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), create: jest.fn(() => { throw new Error(); }), save: jest.fn() });
    const res = createRes();
    await load().create({ body: { full_name: 'x', position: 'x', hire_date: '2022-01-01' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update returns 400 when id missing', async () => {
    mockDeps({});
    const res = createRes();
    await load().update({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('update updates employee', async () => {
    const update = jest.fn().mockResolvedValue(undefined);
    mockDeps({ find: jest.fn().mockResolvedValue([]), update });
    const res = createRes();
    await load().update({ body: { id: 1, full_name: 'РћР±РЅРѕРІР»С‘РЅ' } }, res);
    expect(update).toHaveBeenCalledWith({ id: 1, sto_id: 1 }, expect.objectContaining({ full_name: 'РћР±РЅРѕРІР»С‘РЅ' }));
    expect(res.json).toHaveBeenCalledWith({ message: 'РЎРѕС‚СЂСѓРґРЅРёРє РѕР±РЅРѕРІР»С‘РЅ' });
  });

  test('update returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), update: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().update({ body: { id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('delete returns 400 when id missing', async () => {
    mockDeps({});
    const res = createRes();
    await load().delete({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('delete removes employee', async () => {
    const deleteFn = jest.fn().mockResolvedValue(undefined);
    mockDeps({ find: jest.fn().mockResolvedValue([]), delete: deleteFn });
    const res = createRes();
    await load().delete({ query: { id: '2' } }, res);
    expect(deleteFn).toHaveBeenCalledWith({ id: 2, sto_id: 1 });
    expect(res.json).toHaveBeenCalledWith({ message: 'РЎРѕС‚СЂСѓРґРЅРёРє СѓРґР°Р»С‘РЅ' });
  });

  test('delete returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), delete: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().delete({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});


