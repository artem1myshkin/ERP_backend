export {};

function createRes(): any {
  return {
    status: jest.fn(function () { return this; }),
    json: jest.fn(function (p) { return p; }),
  };
}

function mockTenant(repo: any) {
  jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })) }));
  jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 42) }));
}

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// COSTS CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('CostsController', () => {
  beforeEach(() => { jest.resetModules(); jest.unmock('../../src/database/version-helpers'); });

  const COST = (o: any = {}) => ({ id: 1, version: 1, is_deleted: false, expense_type: 'РќР°Р»', category: 'РђСЂРµРЅРґР°', cost: '3000', payment_date: '2026-04-01T00:00:00.000Z', timestamp: new Date('2026-04-01'), ...o });

  function load() { return require('../../src/modules/costs/costs.service.ts').default; }

  test('getAll returns latest non-deleted costs', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([COST(), COST({ id: 2 })]) });
    const res = createRes();
    await load().getAll({}, res);
    const r = res.json.mock.calls[0][0];
    expect(r).toHaveLength(2);
  });

  test('getAll returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getMaxId returns count', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([COST(), COST({ id: 2 }), COST({ id: 3 })]) });
    const res = createRes();
    await load().getMaxId({}, res);
    expect(res.json).toHaveBeenCalledWith(3);
  });

  test('getMaxId returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getMaxId({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getAllPagination slices results', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([1, 2, 3, 4].map((id) => COST({ id }))) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '3', size: '2' } }, res);
    const r = res.json.mock.calls[0][0];
    expect(r).toHaveLength(2);
    expect(r[0].id).toBe(2);
  });

  test('getAllPagination returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '2', size: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getById returns cost when found', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([COST({ id: 5 })]) });
    const res = createRes();
    await load().getById({ query: { id: '5' } }, res);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ id: 5 }));
  });

  test('getById returns message when not found', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([COST({ id: 1 })]) });
    const res = createRes();
    await load().getById({ query: { id: '99' } }, res);
    expect(res.json).toHaveBeenCalledWith({ message: 'Р Р°СЃС…РѕРґ СЃ id: 99 РЅРµ РЅР°Р№РґРµРЅ' });
  });

  test('getById returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByDate returns 400 when date missing', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getByDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByDate filters by date', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([COST({ payment_date: '2026-04-01T00:00:00.000Z' }), COST({ id: 2, payment_date: '2026-04-05T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getByDate({ query: { date: '2026-04-01' } }, res);
    const r = res.json.mock.calls[0][0];
    expect(r).toHaveLength(1);
    expect(r[0].id).toBe(1);
  });

  test('getSumByDate returns 400 when date missing', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getSumByDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getSumByDate sums costs for the date', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([COST({ cost: '1000', payment_date: '2026-04-01T00:00:00.000Z' }), COST({ id: 2, cost: '500', payment_date: '2026-04-01T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalledWith(1500);
  });

  test('getSumUpToDate returns 400 when date missing', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getSumUpToDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getSumUpToDate sums costs up to date', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([
      COST({ cost: '1000', payment_date: '2026-03-01' }),
      COST({ id: 2, cost: '500', payment_date: '2026-04-15' }),
    ]) });
    const res = createRes();
    await load().getSumUpToDate({ query: { date: '2026-04-10' } }, res);
    expect(res.json).toHaveBeenCalledWith(1000);
  });

  test('create saves cost with timestamp', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextId = jest.fn().mockResolvedValue(7);
    mockTenant({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextId }));
    const res = createRes();
    await load().create({ body: { expense_type: 'РќР°Р»', category: 'РђСЂРµРЅРґР°', cost: 1000 } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 7, version: 1, is_deleted: false }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р Р°СЃС…РѕРґ СЃРѕР·РґР°РЅ' });
  });

  test('create returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().create({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update creates new version preserving timestamp', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const currentRecord = jest.fn().mockResolvedValue({ id: 3, version: 2, timestamp: new Date('2026-01-01'), is_deleted: false });
    mockTenant({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), currentRecord }));
    const res = createRes();
    await load().update({ body: { id: 3, cost: 500 } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 3, version: 3, timestamp: new Date('2026-01-01') }));
  });

  test('update uses version 1 when no current record', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const currentRecord = jest.fn().mockResolvedValue(null);
    mockTenant({ find: jest.fn().mockResolvedValue([]), save });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), currentRecord }));
    const res = createRes();
    await load().update({ body: { id: 99, cost: 100 } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 1 }));
  });

  test('update returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().update({ body: { id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('delete soft-deletes cost', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const currentRecord = jest.fn().mockResolvedValue({ id: 4, version: 1, is_deleted: false });
    mockTenant({ find: jest.fn().mockResolvedValue([]), save });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), currentRecord }));
    const res = createRes();
    await load().delete({ query: { id: '4' }, body: {} }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 2, is_deleted: true }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р Р°СЃС…РѕРґ СѓРґР°Р»С‘РЅ' });
  });

  test('delete returns 404 when not found', async () => {
    const currentRecord = jest.fn().mockResolvedValue(null);
    mockTenant({ find: jest.fn().mockResolvedValue([]), save: jest.fn() });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), currentRecord }));
    const res = createRes();
    await load().delete({ query: { id: '99' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('delete returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().delete({ query: { id: '1' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByDate calls res.json on error (not status)', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error('db')) });
    const res = createRes();
    await load().getByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  test('getSumByDate calls res.json on error (not status)', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error('db')) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  test('getSumUpToDate calls res.json on error (not status)', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error('db')) });
    const res = createRes();
    await load().getSumUpToDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  test('getSumByDate returns 0 when cost is null (|| 0 branch)', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([COST({ cost: null, payment_date: '2026-04-01T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('getSumUpToDate returns 0 when cost is null (|| 0 branch)', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([COST({ cost: null, payment_date: '2026-03-01' })]) });
    const res = createRes();
    await load().getSumUpToDate({ query: { date: '2026-04-10' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('delete uses req.body.id when query.id is absent (?? branch)', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const currentRecord = jest.fn().mockResolvedValue({ id: 6, version: 1, is_deleted: false });
    mockTenant({ find: jest.fn().mockResolvedValue([]), save });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), currentRecord }));
    const res = createRes();
    await load().delete({ query: {}, body: { id: '6' } }, res);
    expect(currentRecord).toHaveBeenCalledWith(expect.anything(), 6, 1);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ is_deleted: true }));
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// CAR-COSTS CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('CarCostsController', () => {
  beforeEach(() => { jest.resetModules(); jest.unmock('../../src/database/version-helpers'); });

  const CC = (o: any = {}) => ({ id: 1, version: 1, is_deleted: false, car_id: 10, expense_type: 'РќР°Р»', category: 'РљСЂР°СЃРєР°', cost: '500', payment_date: '2026-04-01T00:00:00.000Z', ...o });

  function load() { return require('../../src/modules/car-costs/car-costs.service.ts').default; }

  test('getAll returns latest car costs', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC(), CC({ id: 2, car_id: 11 })]) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(2);
  });

  test('getAll returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getMaxId returns count', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC(), CC({ id: 2 })]) });
    const res = createRes();
    await load().getMaxId({}, res);
    expect(res.json).toHaveBeenCalledWith(2);
  });

  test('getMaxId returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getMaxId({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getAllPagination slices', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([1,2,3,4].map((id) => CC({ id }))) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '3', size: '2' } }, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(2);
  });

  test('getAllPagination returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '2', size: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getById returns record when found', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC({ id: 7 })]) });
    const res = createRes();
    await load().getById({ query: { id: '7' } }, res);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ id: 7 }));
  });

  test('getById returns message when not found', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getById({ query: { id: '99' } }, res);
    expect(res.json).toHaveBeenCalledWith({ message: 'Р Р°СЃС…РѕРґ СЃ id: 99 РЅРµ РЅР°Р№РґРµРЅ' });
  });

  test('getById returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getTotalCost sums all costs for a car', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC({ car_id: 5, cost: '300' }), CC({ id: 2, car_id: 5, cost: '200' }), CC({ id: 3, car_id: 6, cost: '100' })]) });
    const res = createRes();
    await load().getTotalCost({ query: { car_id: '5' } }, res);
    expect(res.json).toHaveBeenCalledWith(500);
  });

  test('getTotalCost returns 0 when cost is null (|| 0 branch)', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC({ car_id: 5, cost: null })]) });
    const res = createRes();
    await load().getTotalCost({ query: { car_id: '5' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('getTotalCost returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getTotalCost({ query: { car_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getTotalCostAlt excludes РљСЂР°СЃРєР° category', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([
      CC({ car_id: 1, category: 'РљСЂР°СЃРєР°', cost: '500' }),
      CC({ id: 2, car_id: 1, category: 'РџСЂРѕС‡РµРµ', cost: '200' }),
    ]) });
    const res = createRes();
    await load().getTotalCostAlt({ query: { car_id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith(200);
  });

  test('getTotalCostAlt returns 0 when cost is null (|| 0 branch)', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC({ car_id: 1, category: 'РџСЂРѕС‡РµРµ', cost: null })]) });
    const res = createRes();
    await load().getTotalCostAlt({ query: { car_id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('getTotalCostAlt returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getTotalCostAlt({ query: { car_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('paintCost sums only РљСЂР°СЃРєР° category', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([
      CC({ car_id: 1, category: 'РљСЂР°СЃРєР°', cost: '400' }),
      CC({ id: 2, car_id: 1, category: 'РџСЂРѕС‡РµРµ', cost: '100' }),
    ]) });
    const res = createRes();
    await load().paintCost({ query: { car_id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith(400);
  });

  test('paintCost returns 0 when cost is null (|| 0 branch)', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC({ car_id: 1, category: 'РљСЂР°СЃРєР°', cost: null })]) });
    const res = createRes();
    await load().paintCost({ query: { car_id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('paintCost returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().paintCost({ query: { car_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByDate returns 400 when date missing', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getByDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByDate filters by date', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC({ payment_date: '2026-04-01T00:00:00.000Z' }), CC({ id: 2, payment_date: '2026-04-10T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(1);
  });

  test('getSumByDate returns 400 when date missing', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getSumByDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getSumByDate sums for the date', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC({ cost: '300', payment_date: '2026-04-01T00:00:00.000Z' }), CC({ id: 2, cost: '200', payment_date: '2026-04-01T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalledWith(500);
  });

  test('getSumUpToDate returns 400 when date missing', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getSumUpToDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getSumUpToDate sums up to date', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC({ cost: '1000', payment_date: '2026-03-01' }), CC({ id: 2, cost: '500', payment_date: '2026-05-01' })]) });
    const res = createRes();
    await load().getSumUpToDate({ query: { date: '2026-04-10' } }, res);
    expect(res.json).toHaveBeenCalledWith(1000);
  });

  test('create saves car cost', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextId = jest.fn().mockResolvedValue(10);
    mockTenant({ find: jest.fn().mockResolvedValue([]), save });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextId }));
    const res = createRes();
    await load().create({ body: { car_id: 1, cost: 500, category: 'РљСЂР°СЃРєР°' } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 10, version: 1, car_id: 1 }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р Р°СЃС…РѕРґ РїРѕ РјР°С€РёРЅРµ СЃРѕР·РґР°РЅ' });
  });

  test('create returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().create({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update creates new version', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const currentRecord = jest.fn().mockResolvedValue({ id: 3, version: 1, timestamp: new Date() });
    mockTenant({ find: jest.fn().mockResolvedValue([]), save });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), currentRecord }));
    const res = createRes();
    await load().update({ body: { id: 3, cost: 200 } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 2 }));
  });

  test('update uses version 1 when currentRecord is null (?: branch)', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const currentRecord = jest.fn().mockResolvedValue(null);
    mockTenant({ find: jest.fn().mockResolvedValue([]), save });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), currentRecord }));
    const res = createRes();
    await load().update({ body: { id: 99, cost: 100 } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 1 }));
  });

  test('delete uses req.body.id when query.id is absent (?? branch)', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const currentRecord = jest.fn().mockResolvedValue({ id: 6, version: 1, is_deleted: false });
    mockTenant({ find: jest.fn().mockResolvedValue([]), save });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), currentRecord }));
    const res = createRes();
    await load().delete({ query: {}, body: { id: '6' } }, res);
    expect(currentRecord).toHaveBeenCalledWith(expect.anything(), 6, 1);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ is_deleted: true }));
  });

  test('update returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().update({ body: { id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('delete soft-deletes car cost', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const currentRecord = jest.fn().mockResolvedValue({ id: 5, version: 2, is_deleted: false });
    mockTenant({ find: jest.fn().mockResolvedValue([]), save });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), currentRecord }));
    const res = createRes();
    await load().delete({ query: { id: '5' }, body: {} }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 3, is_deleted: true }));
  });

  test('delete returns 404 when not found', async () => {
    const currentRecord = jest.fn().mockResolvedValue(null);
    mockTenant({ find: jest.fn().mockResolvedValue([]), save: jest.fn() });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), currentRecord }));
    const res = createRes();
    await load().delete({ query: { id: '999' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('delete returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().delete({ query: { id: '1' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByDate calls res.json on error (not status)', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error('db')) });
    const res = createRes();
    await load().getByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  test('getSumByDate calls res.json on error (not status)', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error('db')) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  test('getSumUpToDate calls res.json on error (not status)', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error('db')) });
    const res = createRes();
    await load().getSumUpToDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  test('getSumByDate returns 0 when cost is null (|| 0 branch)', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC({ cost: null, payment_date: '2026-04-01T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('getSumUpToDate returns 0 when cost is null (|| 0 branch)', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([CC({ cost: null, payment_date: '2026-03-01' })]) });
    const res = createRes();
    await load().getSumUpToDate({ query: { date: '2026-04-10' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// RECEIVED CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('ReceivedController', () => {
  beforeEach(() => { jest.resetModules(); jest.unmock('../../src/database/version-helpers'); });

  const REC = (o: any = {}) => ({ id: 1, version: 1, is_deleted: false, employee_id: 1, amount: '500', date: '2026-04-01T00:00:00.000Z', type: 'РЅР°Р»', info: 'Р°РІР°РЅСЃ', ...o });

  function load() { return require('../../src/modules/received/received.service.ts').default; }

  test('getAll returns latest received', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([REC(), REC({ id: 2 })]) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(2);
  });

  test('getAll returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getMaxId returns count', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([REC(), REC({ id: 2 }), REC({ id: 3 })]) });
    const res = createRes();
    await load().getMaxId({}, res);
    expect(res.json).toHaveBeenCalledWith(3);
  });

  test('getMaxId returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getMaxId({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getAllPagination slices', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([1,2,3,4].map((id) => REC({ id }))) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '3', size: '2' } }, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(2);
  });

  test('getAllPagination returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '2', size: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getAllVersion returns all versions', async () => {
    const all = [REC(), REC({ id: 1, version: 2 })];
    mockTenant({ find: jest.fn().mockResolvedValue(all) });
    const res = createRes();
    await load().getAllVersion({}, res);
    expect(res.json).toHaveBeenCalledWith(all);
  });

  test('getAllVersion returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllVersion({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getById returns record when found', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([REC({ id: 7 })]) });
    const res = createRes();
    await load().getById({ query: { id: '7' } }, res);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ id: 7 }));
  });

  test('getById returns message when not found', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getById({ query: { id: '99' } }, res);
    expect(res.json).toHaveBeenCalledWith({ message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
  });

  test('getById returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('totalEmployeeReceived sums for employee', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([REC({ employee_id: 3, amount: '400' }), REC({ id: 2, employee_id: 3, amount: '200' }), REC({ id: 3, employee_id: 5, amount: '100' })]) });
    const res = createRes();
    await load().totalEmployeeReceived({ query: { employee_id: '3' } }, res);
    expect(res.json).toHaveBeenCalledWith(600);
  });

  test('totalEmployeeReceived returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().totalEmployeeReceived({ query: { employee_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('totalReceived sums all', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([REC({ amount: '1000' }), REC({ id: 2, amount: '500' })]) });
    const res = createRes();
    await load().totalReceived({}, res);
    expect(res.json).toHaveBeenCalledWith(1500);
  });

  test('totalReceived returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().totalReceived({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByDate returns 400 when date missing', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getByDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByDate filters by date', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([REC({ date: '2026-04-01T00:00:00.000Z' }), REC({ id: 2, date: '2026-04-10T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(1);
  });

  test('getSumByDate returns 400 when date missing', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getSumByDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getSumByDate sums for the date', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([REC({ amount: '300', date: '2026-04-01T00:00:00.000Z' }), REC({ id: 2, amount: '200', date: '2026-04-01T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalledWith(500);
  });

  test('create saves received record', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextId = jest.fn().mockResolvedValue(5);
    mockTenant({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextId }));
    const res = createRes();
    await load().create({ body: { employee_id: 1, amount: 500, type: 'РЅР°Р»' } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 5, version: 1 }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р’С‹РїР»Р°С‚Р° СЃРѕР·РґР°РЅР°' });
  });

  test('create returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().create({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update creates new version', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextVersion = jest.fn().mockResolvedValue(4);
    mockTenant({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([REC({ version: 3 })]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextVersion }));
    const res = createRes();
    await load().update({ body: { id: 1, amount: 600 } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 4 }));
  });

  test('update returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().update({ body: { id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('delete soft-deletes record', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const findBy = jest.fn().mockResolvedValue([REC({ id: 5, version: 2 }), REC({ id: 5, version: 1 })]);
    mockTenant({ find: jest.fn().mockResolvedValue([]), save, findBy });
    const res = createRes();
    await load().delete({ query: { id: '5' }, body: {} }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 3, is_deleted: true }));
  });

  test('delete returns 404 when not found', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([]), save: jest.fn(), findBy: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().delete({ query: { id: '99' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('delete returns 500 on error', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn(), findBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().delete({ query: { id: '1' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByDate calls res.json on error (not status)', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error('db')) });
    const res = createRes();
    await load().getByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  test('getSumByDate calls res.json on error (not status)', async () => {
    mockTenant({ find: jest.fn().mockRejectedValue(new Error('db')) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  test('totalEmployeeReceived returns 0 when amount is null (|| 0 branch)', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([REC({ employee_id: 2, amount: null })]) });
    const res = createRes();
    await load().totalEmployeeReceived({ query: { employee_id: '2' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('totalReceived returns 0 when amount is null (|| 0 branch)', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([REC({ amount: null })]) });
    const res = createRes();
    await load().totalReceived({}, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('getSumByDate returns 0 when amount is null (|| 0 branch)', async () => {
    mockTenant({ find: jest.fn().mockResolvedValue([REC({ amount: null, date: '2026-04-01T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('delete uses req.body.id when query.id is absent (?? branch)', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const findBy = jest.fn().mockResolvedValue([REC({ id: 7, version: 1 })]);
    mockTenant({ find: jest.fn().mockResolvedValue([]), save, findBy });
    const res = createRes();
    await load().delete({ query: {}, body: { id: '7' } }, res);
    expect(findBy).toHaveBeenCalledWith({ id: 7, sto_id: 1 });
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ is_deleted: true }));
  });
});


