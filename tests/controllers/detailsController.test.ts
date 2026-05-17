export {};

function createRes(): any {
  return {
    status: jest.fn(function () { return this; }),
    json: jest.fn(function (p) { return p; }),
    send: jest.fn(function (p) { return p; }),
    setHeader: jest.fn(),
  };
}

function mockDeps(detailRepo: any, carRepo?: any) {
  const getRepository = carRepo
    ? jest.fn((entity: any) => entity.name === 'CarEntity' ? carRepo : detailRepo)
    : jest.fn(() => detailRepo);
  jest.doMock('../../src/database/main-data-source', () => ({
    getTenantDS: jest.fn(() => ({ getRepository })),
  }));
  jest.doMock('../../src/common/middleware/request-context', () => ({
    getRequestStoId: jest.fn(() => 1),
    getRequestUserId: jest.fn(() => 42),
  }));
}

const D = (o: any = {}) => ({
  id: 1, version: 1, is_deleted: false, car_id: 1,
  name: 'Р”РµС‚Р°Р»СЊ', price: '200', cost_client: '300',
  p_date: '2026-04-01', in_p: null, in_f: null, ...o,
});

const CAR = (o: any = {}) => ({
  id: 1, version: 1, is_deleted: false, out_fact: null, detail: true, ...o,
});

describe('DetailsController', () => {
  beforeEach(() => { jest.resetModules(); jest.unmock('../../src/database/version-helpers'); });

  function load() { return require('../../src/modules/details/details.service.ts').default; }

  // в”Ђв”Ђ getAll в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getAll returns latest details', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D(), D({ id: 2 })]) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(2);
  });

  test('getAll returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ getMaxId в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getMaxId returns count of unique details', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D(), D({ id: 2 }), D({ id: 3 })]) });
    const res = createRes();
    await load().getMaxId({}, res);
    expect(res.json).toHaveBeenCalledWith(3);
  });

  test('getMaxId returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getMaxId({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ getAllPagination в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getAllPagination slices results', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([1, 2, 3, 4].map((id) => D({ id }))) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '3', size: '2' } }, res);
    const r = res.json.mock.calls[0][0];
    expect(r).toHaveLength(2);
    expect(r[0].id).toBe(2);
  });

  test('getAllPagination returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '1', size: '5' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ getById в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getById returns found detail', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D({ id: 5 })]) });
    const res = createRes();
    await load().getById({ query: { id: '5' } }, res);
    expect(res.json.mock.calls[0][0]).toMatchObject({ id: 5 });
  });

  test('getById returns not-found message when missing', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getById({ query: { id: '99' } }, res);
    expect(res.json.mock.calls[0][0]).toMatchObject({ message: expect.stringContaining('99') });
  });

  test('getById returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ getByCarId в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getByCarId filters by car_id', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D({ car_id: 1 }), D({ id: 2, car_id: 2 })]) });
    const res = createRes();
    await load().getByCarId({ query: { id: '1' } }, res);
    const r = res.json.mock.calls[0][0];
    expect(r).toHaveLength(1);
    expect(r[0].car_id).toBe(1);
  });

  test('getByCarId returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getByCarId({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ getStatus в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getStatus returns 400 when no car_id', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) }, { find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getStatus({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getStatus returns empty string when car not found', async () => {
    const detailRepo = { find: jest.fn().mockResolvedValue([]) };
    const carRepo = { find: jest.fn().mockResolvedValue([]) };
    mockDeps(detailRepo, carRepo);
    const res = createRes();
    await load().getStatus({ query: { id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith('');
  });

  test('getStatus returns empty string when car is closed (out_fact set)', async () => {
    const detailRepo = { find: jest.fn().mockResolvedValue([]) };
    const carRepo = { find: jest.fn().mockResolvedValue([CAR({ out_fact: '2026-04-01' })]) };
    mockDeps(detailRepo, carRepo);
    const res = createRes();
    await load().getStatus({ query: { id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith('');
  });

  test('getStatus returns РќРµ С‚СЂРµР±СѓСЋС‚СЃСЏ when detail=false and no details', async () => {
    const detailRepo = { find: jest.fn().mockResolvedValue([]) };
    const carRepo = { find: jest.fn().mockResolvedValue([CAR({ detail: false })]) };
    mockDeps(detailRepo, carRepo);
    const res = createRes();
    await load().getStatus({ query: { id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith('РќРµ С‚СЂРµР±СѓСЋС‚СЃСЏ');
  });

  test('getStatus returns РќР°РґРѕ С‡С‚Рѕ-С‚Рѕ?! when no details for active car', async () => {
    const detailRepo = { find: jest.fn().mockResolvedValue([]) };
    const carRepo = { find: jest.fn().mockResolvedValue([CAR()]) };
    mockDeps(detailRepo, carRepo);
    const res = createRes();
    await load().getStatus({ query: { id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith('РќР°РґРѕ С‡С‚Рѕ-С‚Рѕ?!');
  });

  test('getStatus returns РќР°РґРѕ Р·Р°РєР°Р·Р°С‚СЊ! when some details have no in_p', async () => {
    const detailRepo = { find: jest.fn().mockResolvedValue([D({ in_p: null }), D({ id: 2, in_p: '2026-04-10' })]) };
    const carRepo = { find: jest.fn().mockResolvedValue([CAR()]) };
    mockDeps(detailRepo, carRepo);
    const res = createRes();
    await load().getStatus({ query: { id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith('РќР°РґРѕ Р·Р°РєР°Р·Р°С‚СЊ!');
  });

  test('getStatus returns Р’СЃРµ РїСЂРёРµС…Р°Р»Рѕ when all details have in_f', async () => {
    const detailRepo = { find: jest.fn().mockResolvedValue([D({ in_p: '2026-04-10', in_f: '2026-04-12' }), D({ id: 2, in_p: '2026-04-10', in_f: '2026-04-13' })]) };
    const carRepo = { find: jest.fn().mockResolvedValue([CAR()]) };
    mockDeps(detailRepo, carRepo);
    const res = createRes();
    await load().getStatus({ query: { id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith('Р’СЃРµ РїСЂРёРµС…Р°Р»Рѕ');
  });

  test('getStatus returns РћРїР°Р·РґС‹РІР°СЋС‚ when some overdue details without in_f', async () => {
    const pastDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const detailRepo = { find: jest.fn().mockResolvedValue([D({ in_p: pastDate, in_f: null })]) };
    const carRepo = { find: jest.fn().mockResolvedValue([CAR()]) };
    mockDeps(detailRepo, carRepo);
    const res = createRes();
    await load().getStatus({ query: { id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith('РћРїР°Р·РґС‹РІР°СЋС‚');
  });

  test('getStatus returns РџСЂРёРµРґСѓС‚ when details expected in future', async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const detailRepo = { find: jest.fn().mockResolvedValue([D({ in_p: futureDate, in_f: null })]) };
    const carRepo = { find: jest.fn().mockResolvedValue([CAR()]) };
    mockDeps(detailRepo, carRepo);
    const res = createRes();
    await load().getStatus({ query: { id: '1' } }, res);
    const call = res.json.mock.calls[0][0] as string;
    expect(call).toMatch(/РџСЂРёРµРґСѓС‚/);
  });

  test('getStatus returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) }, { find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getStatus({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ getTotalClientCost в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getTotalClientCost returns 400 when no car_id', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getTotalClientCost({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getTotalClientCost sums cost_client for car', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D({ car_id: 5, cost_client: '300' }), D({ id: 2, car_id: 5, cost_client: '200' }), D({ id: 3, car_id: 6, cost_client: '999' })]) });
    const res = createRes();
    await load().getTotalClientCost({ query: { car_id: '5' } }, res);
    expect(res.json).toHaveBeenCalledWith(500);
  });

  test('getTotalClientCost returns 0 when cost_client is null (|| 0 branch)', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D({ car_id: 5, cost_client: null })]) });
    const res = createRes();
    await load().getTotalClientCost({ query: { car_id: '5' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('getTotalClientCost returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getTotalClientCost({ query: { car_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ getTotalCost в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getTotalCost returns 400 when no id', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getTotalCost({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getTotalCost sums price for car', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D({ car_id: 3, price: '100' }), D({ id: 2, car_id: 3, price: '50' })]) });
    const res = createRes();
    await load().getTotalCost({ query: { id: '3' } }, res);
    expect(res.json).toHaveBeenCalledWith(150);
  });

  test('getTotalCost returns 0 when price is null (|| 0 branch)', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D({ car_id: 3, price: null })]) });
    const res = createRes();
    await load().getTotalCost({ query: { id: '3' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('getTotalCost returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getTotalCost({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ getByDate в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getByDate returns 400 when date missing', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getByDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByDate filters by p_date', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D({ p_date: '2026-04-01T00:00:00.000Z' }), D({ id: 2, p_date: '2026-04-02T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(1);
  });

  test('getByDate calls res.json on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error('db error')) });
    const res = createRes();
    await load().getByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
  });

  // в”Ђв”Ђ getSumByDate в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getSumByDate returns 400 when date missing', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getSumByDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getSumByDate sums prices for date', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D({ price: '100', p_date: '2026-04-01T00:00:00.000Z' }), D({ id: 2, price: '50', p_date: '2026-04-01T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalledWith(150);
  });

  test('getSumByDate returns 0 when price is null (|| 0 branch)', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D({ price: null, p_date: '2026-04-01T00:00:00.000Z' })]) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('getSumByDate calls res.json on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getSumByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
  });

  // в”Ђв”Ђ getSumUpToDate в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getSumUpToDate returns 400 when date missing', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getSumUpToDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getSumUpToDate sums details up to date', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([
      D({ price: '100', p_date: '2026-03-01' }),
      D({ id: 2, price: '200', p_date: '2026-05-01' }),
    ]) });
    const res = createRes();
    await load().getSumUpToDate({ query: { date: '2026-04-10' } }, res);
    expect(res.json).toHaveBeenCalledWith(100);
  });

  test('getSumUpToDate returns 0 when price is null (|| 0 branch)', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([D({ price: null, p_date: '2026-03-01' })]) });
    const res = createRes();
    await load().getSumUpToDate({ query: { date: '2026-04-10' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('getSumUpToDate calls res.json on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getSumUpToDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
  });

  // в”Ђв”Ђ create в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('create returns 400 when dates are invalid', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), save: jest.fn() });
    const res = createRes();
    await load().create({ body: { car_id: 1, p_date: 'not-a-date' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('create saves detail with version 1', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextId = jest.fn().mockResolvedValue(5);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextId }));
    const res = createRes();
    await load().create({ body: { car_id: 1, name: 'Р‘Р°РјРїРµСЂ', price: 500, cost_client: 600, p_date: '2026-04-01', in_p: null, in_f: null } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 5, version: 1, is_deleted: false }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р—/Р§ РґРѕР±Р°РІР»РµРЅР°' });
  });

  test('create returns 500 on db error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().create({ body: { car_id: 1, p_date: '2026-04-01' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ createCount в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('createCount returns 400 when dates invalid', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), save: jest.fn() });
    const res = createRes();
    await load().createCount({ body: { count: 2, in_p: 'bad' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('createCount creates count records', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    let callCount = 0;
    const nextId = jest.fn().mockImplementation(() => Promise.resolve(++callCount));
    mockDeps({ find: jest.fn().mockResolvedValue([]), save });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextId }));
    const res = createRes();
    await load().createCount({ body: { car_id: 1, name: 'Р”РµС‚Р°Р»СЊ', count: 3, p_date: '2026-04-01' } }, res);
    expect(save).toHaveBeenCalledTimes(3);
    expect(res.json).toHaveBeenCalledWith({ message: 'Р—/Р§ РґРѕР±Р°РІР»РµРЅС‹' });
  });

  test('createCount returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().createCount({ body: { car_id: 1, count: 2 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ update в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('update returns 400 when dates invalid', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), save: jest.fn(), findBy: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().update({ body: { id: 1, in_p: 'bad-date' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('update creates new version', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextVersion = jest.fn().mockResolvedValue(4);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextVersion }));
    const res = createRes();
    await load().update({ body: { id: 2, car_id: 1, p_date: '2026-04-01' } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 4 }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р—/Р§ РѕР±РЅРѕРІР»РµРЅР°' });
  });

  test('update returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().update({ body: { id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђ delete в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('delete returns 501 not implemented', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    load().delete({}, res);
    expect(res.status).toHaveBeenCalledWith(501);
  });
});


