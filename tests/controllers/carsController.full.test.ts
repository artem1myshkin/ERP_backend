export {};

function createResponse(): any {
  return {
    headers: {},
    status: jest.fn(function () { return this; }),
    json: jest.fn(function (p) { return p; }),
    send: jest.fn(function (p) { return p; }),
    setHeader: jest.fn(function (k: string, v: string) { this.headers[k] = v; }),
  };
}

const CAR = (override: any = {}) => ({
  id: 1, version: 1, is_deleted: false,
  name: 'BMW', car_number: 'Рђ001', client_name: 'РљР»РёРµРЅС‚', contacts: '+7999',
  in_plan: '2026-04-01', in_fact: '2026-04-02', out_plan: '2026-04-10', out_fact: null,
  price: 5000, paint: 200, prepayment: 1000, pay_type: null,
  prepayment_paytipe: null, detail: true, is_deleted: false,
  ...override,
});

describe('CarsController вЂ” full coverage', () => {
  beforeEach(() => jest.resetModules());

  // в”Ђв”Ђв”Ђ helpers в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  function mockDeps(cars: any[], extra: any = {}) {
    const carRepo = { find: jest.fn().mockResolvedValue(cars), count: jest.fn().mockResolvedValue(cars.length), save: jest.fn().mockResolvedValue(undefined), findBy: jest.fn().mockResolvedValue(cars.filter(() => true)), ...extra.carRepo };
    const detailRepo = { findBy: jest.fn().mockResolvedValue([]), find: jest.fn().mockResolvedValue([]), ...extra.detailRepo };
    const getTenantDS = jest.fn(() => ({
      getRepository: jest.fn((entity: any) => entity.name === 'CarEntity' ? carRepo : detailRepo),
    }));
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 1),
      getRequestUserId: jest.fn(() => 42),
    }));
    jest.doMock('../../src/database/version-helpers', () => {
      const actual = jest.requireActual('../../src/database/version-helpers');
      return { ...actual, ...extra.versionHelpers };
    });
    return { carRepo, detailRepo, getTenantDS };
  }

  function loadController() {
    return require('../../src/modules/cars/cars.service.ts').default;
  }

  // в”Ђв”Ђв”Ђ getAll в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getAll returns latest non-deleted cars', async () => {
    mockDeps([CAR(), CAR({ id: 1, version: 2 }), CAR({ id: 2, version: 1 })]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getAll({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(2);
    expect(result[0].version).toBe(2);
  });

  test('getAll filters deleted records', async () => {
    mockDeps([CAR(), CAR({ id: 1, version: 2, is_deleted: true })]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getAll({}, res);
    expect(res.json).toHaveBeenCalledWith([]);
  });

  test('getAll returns 500 on repo error', async () => {
    const getTenantDS = jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error('db fail')) })) }));
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getCarsIn в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getCarsIn returns cars with in_fact and no out_fact', async () => {
    mockDeps([
      CAR({ id: 1, in_fact: '2026-04-02', out_fact: null }),
      CAR({ id: 2, in_fact: null, out_fact: null }),
      CAR({ id: 3, in_fact: '2026-04-01', out_fact: '2026-04-10' }),
    ]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getCarsIn({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  test('getCarsIn returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getCarsIn({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getCarsOnList в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getCarsOnList returns all cars without out_fact', async () => {
    mockDeps([
      CAR({ id: 1, out_fact: null }),
      CAR({ id: 2, out_fact: '2026-04-10' }),
      CAR({ id: 3, out_fact: null }),
    ]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getCarsOnList({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(2);
    expect(result.map((c: any) => c.id)).toEqual([1, 3]);
  });

  test('getCarsOnList returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getCarsOnList({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getMaxId в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getMaxId returns count of unique latest cars', async () => {
    mockDeps([CAR({ id: 1 }), CAR({ id: 2 }), CAR({ id: 3 })]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getMaxId({}, res);
    expect(res.json).toHaveBeenCalledWith(3);
  });

  test('getMaxId returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getMaxId({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getAllPagination в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getAllPagination slices results correctly', async () => {
    const cars = [1, 2, 3, 4, 5].map((id) => CAR({ id }));
    mockDeps(cars);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getAllPagination({ query: { pageParam: '3', size: '2' } }, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe(2);
    expect(result[1].id).toBe(3);
  });

  test('getAllPagination returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getAllPagination({ query: { pageParam: '3', size: '2' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getAllVersion в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getAllVersion returns all rows including all versions', async () => {
    const all = [CAR({ version: 1 }), CAR({ version: 2 }), CAR({ id: 2, version: 1 })];
    mockDeps(all);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getAllVersion({}, res);
    expect(res.json).toHaveBeenCalledWith(all);
  });

  test('getAllVersion returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getAllVersion({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getMaxIdVersion в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getMaxIdVersion returns total row count minus one', async () => {
    const repo = { count: jest.fn().mockResolvedValue(7) };
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getMaxIdVersion({}, res);
    expect(res.json).toHaveBeenCalledWith(6);
  });

  test('getMaxIdVersion returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ count: jest.fn().mockRejectedValue(new Error()) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getMaxIdVersion({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getAllVersionPagination в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getAllVersionPagination slices all versions', async () => {
    const all = [1, 2, 3, 4, 5].map((v) => ({ id: 1, version: v }));
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue(all) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getAllVersionPagination({ query: { pageParam: '4', size: '2' } }, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(2);
    expect(result[0].version).toBe(3);
  });

  test('getAllVersionPagination returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getAllVersionPagination({ query: { pageParam: '2', size: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getById в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getById returns car when found', async () => {
    mockDeps([CAR({ id: 5 })]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getById({ query: { id: '5' } }, res);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ id: 5 }));
  });

  test('getById returns message when not found', async () => {
    mockDeps([CAR({ id: 1 })]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getById({ query: { id: '99' } }, res);
    expect(res.json).toHaveBeenCalledWith({ message: 'РњР°С€РёРЅР° СЃ id: 99 РЅРµ РЅР°Р№РґРµРЅР°' });
  });

  test('getById returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getByDate в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getByDate returns cars matching out_fact date', async () => {
    mockDeps([
      CAR({ id: 1, out_fact: '2026-04-05T00:00:00.000Z' }),
      CAR({ id: 2, out_fact: '2026-04-06T00:00:00.000Z' }),
      CAR({ id: 3, out_fact: null }),
    ]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getByDate({ query: { date: '2026-04-05' } }, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  test('getByDate returns 400 when date not provided', async () => {
    mockDeps([]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getByDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByDate calls res.json on error (catch branch)', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error('db')) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 1) }));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getCashCars в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getCashCars returns cars with cash payment or prepayment', async () => {
    mockDeps([
      CAR({ id: 1, pay_type: 'РЅР°Р»', price: 5000, prepayment_paytipe: null, prepayment: null }),
      CAR({ id: 2, pay_type: null, price: null, prepayment_paytipe: 'РЅР°Р»', prepayment: 1000 }),
      CAR({ id: 3, pay_type: 'Р±РµР·РЅР°Р»', price: 3000, prepayment_paytipe: null }),
    ]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getCashCars({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ name: 'BMW', price: 5000, prepayment: null });
    expect(result[1]).toMatchObject({ name: 'BMW', price: null, prepayment: 1000 });
  });

  test('getCashCars calls res.json on error (catch branch)', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error('db')) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 1) }));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getCashCars({}, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getUndefinedCars в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getUndefinedCars returns cars with out_fact but no pay_type', async () => {
    mockDeps([
      CAR({ id: 1, out_fact: '2026-04-10', pay_type: null }),
      CAR({ id: 2, out_fact: '2026-04-10', pay_type: 'РЅР°Р»' }),
      CAR({ id: 3, out_fact: null, pay_type: null }),
    ]);
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getUndefinedCars({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  test('getUndefinedCars calls res.json on error (catch branch)', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error('db')) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 1) }));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.getUndefinedCars({}, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ create в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('create saves car with version 1 and next id', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextId = jest.fn().mockResolvedValue(10);
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ save, find: jest.fn().mockResolvedValue([]) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 5) }));
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextId }));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.create({ body: { name: 'Toyota', car_number: 'Р‘002', in_plan: '2026-04-01', in_fact: null, out_plan: null, out_fact: null } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 10, version: 1, user_login: '5', name: 'Toyota', is_deleted: false }));
    expect(res.json).toHaveBeenCalledWith({ message: 'РњР°С€РёРЅР° СЃРѕР·РґР°РЅР°' });
  });

  test('create returns 400 on invalid date', async () => {
    const save = jest.fn();
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ save, find: jest.fn().mockResolvedValue([]) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 5) }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.create({ body: { name: 'Toyota', in_plan: 'not-a-date' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(save).not.toHaveBeenCalled();
  });

  test('create returns 500 on db error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error('db')) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 5) }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.create({ body: { in_plan: null, in_fact: null, out_plan: null, out_fact: null } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ update в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('update saves new version', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextVersion = jest.fn().mockResolvedValue(3);
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn((entity: any) => entity.name === 'CarEntity' ? { save, find: jest.fn().mockResolvedValue([]) } : { findBy: jest.fn().mockResolvedValue([]) }) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 5) }));
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextVersion }));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.update({ body: { id: 1, name: 'BMW Updated', in_plan: null, in_fact: null, out_plan: null, out_fact: null, detail: true } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 1, version: 3, name: 'BMW Updated' }));
    expect(res.json).toHaveBeenCalledWith({ message: 'РњР°С€РёРЅР° СЃ id: 1 - РѕР±РЅРѕРІР»РµРЅР°' });
  });

  test('update returns 400 on invalid date', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]), findBy: jest.fn().mockResolvedValue([]) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 5) }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.update({ body: { id: 1, in_plan: 'bad-date', in_fact: null, out_plan: null, out_fact: null } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('update returns 400 when trying to remove detail=false but active details exist', async () => {
    const save = jest.fn();
    const nextVersion = jest.fn().mockResolvedValue(2);
    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({
        getRepository: jest.fn((entity: any) =>
          entity.name === 'DetailEntity'
            ? { findBy: jest.fn().mockResolvedValue([{ id: 1, version: 1, is_deleted: false, car_id: 1 }]) }
            : { save, find: jest.fn().mockResolvedValue([]), findBy: jest.fn().mockResolvedValue([]) }
        ),
      })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 5) }));
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextVersion }));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.update({ body: { id: 1, in_plan: null, in_fact: null, out_plan: null, out_fact: null, detail: false } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(save).not.toHaveBeenCalled();
  });

  test('update returns 500 on db error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error('fail')), findBy: jest.fn().mockRejectedValue(new Error('fail')) })) })) }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 5) }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    await ctrl.update({ body: { id: 1, in_plan: null, in_fact: null, out_plan: null, out_fact: null, detail: true } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ legacy stubs в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('delete stub returns 501', () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn() }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    ctrl.delete({}, res);
    expect(res.status).toHaveBeenCalledWith(501);
  });

  test('getByDates stub returns 501', () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn() }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(), getRequestUserId: jest.fn() }));
    jest.doMock('../../src/database/version-helpers', () => jest.requireActual('../../src/database/version-helpers'));
    const ctrl = loadController();
    const res = createResponse();
    ctrl.getByDates({}, res);
    expect(res.status).toHaveBeenCalledWith(501);
  });
});


