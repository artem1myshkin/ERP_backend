export {};

function createRes(): any {
  return {
    status: jest.fn(function () { return this; }),
    json: jest.fn(function (p) { return p; }),
    send: jest.fn(function (p) { return p; }),
    setHeader: jest.fn(),
  };
}

function mockDeps(repo: any) {
  jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })) }));
  jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 42) }));
}

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// SALARY CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('SalaryController', () => {
  beforeEach(() => { jest.resetModules(); jest.unmock('../../src/database/version-helpers'); });

  const S = (o: any = {}) => ({ id: 1, version: 1, is_deleted: false, employee_id: 1, earned: '1000', salary_type: 'РћСЃРЅРѕРІРЅР°СЏ', salary_date: '2026-04-01', ...o });

  function load() { return require('../../src/modules/salary/salary.service.ts').default; }

  test('getAll returns latest salaries', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([S(), S({ id: 2 })]) });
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

  test('getMaxId returns count', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([S(), S({ id: 2 }), S({ id: 3 })]) });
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

  test('getAllPagination slices results', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([1,2,3,4].map((id) => S({ id }))) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '3', size: '2' } }, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(2);
  });

  test('getAllPagination returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '2', size: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getAllVersion returns all rows', async () => {
    const all = [S(), S({ id: 1, version: 2 })];
    mockDeps({ find: jest.fn().mockResolvedValue(all) });
    const res = createRes();
    await load().getAllVersion({}, res);
    expect(res.json).toHaveBeenCalledWith(all);
  });

  test('getAllVersion returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllVersion({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getById returns record when found', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([S({ id: 5 })]) });
    const res = createRes();
    await load().getById({ query: { id: '5' } }, res);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ id: 5 }));
  });

  test('getById returns message when not found', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getById({ query: { id: '99' } }, res);
    expect(res.json).toHaveBeenCalledWith({ message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
  });

  test('getById returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('totalEarned sums all salaries', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([S({ earned: '500' }), S({ id: 2, earned: '300' })]) });
    const res = createRes();
    await load().totalEarned({}, res);
    expect(res.json).toHaveBeenCalledWith(800);
  });

  test('totalEarned returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().totalEarned({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('totalEmployeeEarned sums for employee', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([S({ employee_id: 5, earned: '400' }), S({ id: 2, employee_id: 5, earned: '100' }), S({ id: 3, employee_id: 6, earned: '999' })]) });
    const res = createRes();
    await load().totalEmployeeEarned({ query: { employee_id: '5' } }, res);
    expect(res.json).toHaveBeenCalledWith(500);
  });

  test('totalEmployeeEarned returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().totalEmployeeEarned({ query: { employee_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('create saves salary with version 1', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextId = jest.fn().mockResolvedValue(8);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextId }));
    const res = createRes();
    await load().create({ body: { salary_type: 'РћСЃРЅРѕРІРЅР°СЏ', employee_id: 1, earned: 1500 } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 8, version: 1 }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р—Р°СЂРїР»Р°С‚Р° СЃРѕР·РґР°РЅР°' });
  });

  test('create returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().create({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update creates new version', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextVersion = jest.fn().mockResolvedValue(3);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextVersion }));
    const res = createRes();
    await load().update({ body: { id: 1, earned: 2000 } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 3 }));
  });

  test('update returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().update({ body: { id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('delete soft-deletes salary', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const findBy = jest.fn().mockResolvedValue([S({ id: 3, version: 2 }), S({ id: 3, version: 1 })]);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy });
    const res = createRes();
    await load().delete({ query: { id: '3' }, body: {} }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 3, is_deleted: true }));
  });

  test('delete returns 404 when not found', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), save: jest.fn(), findBy: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().delete({ query: { id: '99' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('delete returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn(), findBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().delete({ query: { id: '1' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('totalEarned returns 0 when earned is null (|| 0 branch)', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([S({ earned: null })]) });
    const res = createRes();
    await load().totalEarned({}, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('totalEmployeeEarned returns 0 when earned is null (|| 0 branch)', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([S({ employee_id: 3, earned: null })]) });
    const res = createRes();
    await load().totalEmployeeEarned({ query: { employee_id: '3' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('delete uses req.body.id when query.id is absent (?? branch)', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const findBy = jest.fn().mockResolvedValue([S({ id: 9, version: 1 })]);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy });
    const res = createRes();
    await load().delete({ query: {}, body: { id: '9' } }, res);
    expect(findBy).toHaveBeenCalledWith({ id: 9, sto_id: 1 });
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ is_deleted: true }));
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// SALARY-CARS CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('SalaryCarsController', () => {
  beforeEach(() => { jest.resetModules(); jest.unmock('../../src/database/version-helpers'); });

  const SC = (o: any = {}) => ({ id: 1, version: 1, is_deleted: false, car_id: 10, employee_id: 1, earned: '500', salary_type: 'Р Р°Р±РѕС‚Р°', salary_date: '2026-04-01', ...o });
  const CAR = (o: any = {}) => ({ id: 10, version: 1, is_deleted: false, out_fact: '2026-04-10', ...o });

  function mockMultiRepo(salaries: any[], cars: any[]) {
    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({
        getRepository: jest.fn((entity: any) =>
          entity.name === 'CarEntity'
            ? { find: jest.fn().mockResolvedValue(cars) }
            : { find: jest.fn().mockResolvedValue(salaries), save: jest.fn().mockResolvedValue(undefined), findBy: jest.fn().mockResolvedValue(salaries.filter(() => true)) }
        ),
      })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({ getRequestStoId: jest.fn(() => 1), getRequestUserId: jest.fn(() => 42) }));
  }

  function load() { return require('../../src/modules/salary-cars/salary-cars.service.ts').default; }

  test('getAll returns salary records for cars with out_fact', async () => {
    mockMultiRepo([SC({ car_id: 10 }), SC({ id: 2, car_id: 11 })], [CAR({ id: 10 }), CAR({ id: 11, out_fact: null })]);
    const res = createRes();
    await load().getAll({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(1);
    expect(result[0].car_id).toBe(10);
  });

  test('getAll returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getAllVersion returns all latest records (unfiltered)', async () => {
    mockMultiRepo([SC(), SC({ id: 2 })], []);
    const res = createRes();
    await load().getAllVersion({}, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(2);
  });

  test('getAllVersion returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllVersion({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getMaxId returns count', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([SC(), SC({ id: 2 }), SC({ id: 3 })]) });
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

  test('getAllPagination slices', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([1,2,3,4].map((id) => SC({ id }))) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '3', size: '2' } }, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(2);
  });

  test('getAllPagination returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '2', size: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getById returns record when found', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([SC({ id: 7 })]) });
    const res = createRes();
    await load().getById({ query: { id: '7' } }, res);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ id: 7 }));
  });

  test('getById returns message when not found', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getById({ query: { id: '99' } }, res);
    expect(res.json).toHaveBeenCalledWith({ message: 'РќРµ РЅР°Р№РґРµРЅРѕ' });
  });

  test('getById returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getByCarId returns records for car', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([SC({ car_id: 5 }), SC({ id: 2, car_id: 6 })]) });
    const res = createRes();
    await load().getByCarId({ query: { car_id: '5' } }, res);
    const r = res.json.mock.calls[0][0];
    expect(r).toHaveLength(1);
    expect(r[0].car_id).toBe(5);
  });

  test('getByCarId returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getByCarId({ query: { car_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('materials sums РњР°С‚РµСЂРёР°Р»С‹ type records', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([SC({ car_id: 1, salary_type: 'РњР°С‚РµСЂРёР°Р»С‹', earned: '300' }), SC({ id: 2, car_id: 1, salary_type: 'Р Р°Р±РѕС‚Р°', earned: '200' })]) });
    const res = createRes();
    await load().materials({ query: { car_id: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith(300);
  });

  test('materials returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().materials({ query: { car_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getTotalSalary sums all records for car', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([SC({ car_id: 2, earned: '400' }), SC({ id: 2, car_id: 2, earned: '100' })]) });
    const res = createRes();
    await load().getTotalSalary({ query: { car_id: '2' } }, res);
    expect(res.json).toHaveBeenCalledWith(500);
  });

  test('getTotalSalary returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getTotalSalary({ query: { car_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('totalEmployeeEarned sums only for cars with out_fact', async () => {
    mockMultiRepo([SC({ employee_id: 3, car_id: 10, earned: '400' }), SC({ id: 2, employee_id: 3, car_id: 11, earned: '200' })], [CAR({ id: 10 }), CAR({ id: 11, out_fact: null })]);
    const res = createRes();
    await load().totalEmployeeEarned({ query: { employee_id: '3' } }, res);
    expect(res.json).toHaveBeenCalledWith(400);
  });

  test('totalEmployeeEarned returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().totalEmployeeEarned({ query: { employee_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('totalEarned sums all for finished cars', async () => {
    mockMultiRepo([SC({ car_id: 10, earned: '600' }), SC({ id: 2, car_id: 11, earned: '200' })], [CAR({ id: 10 }), CAR({ id: 11, out_fact: null })]);
    const res = createRes();
    await load().totalEarned({}, res);
    expect(res.json).toHaveBeenCalledWith(600);
  });

  test('totalEarned returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().totalEarned({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('create saves record', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextId = jest.fn().mockResolvedValue(9);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextId }));
    const res = createRes();
    await load().create({ body: { car_id: 1, employee_id: 1, earned: 500 } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 9, version: 1 }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р—Р°РїРёСЃСЊ Р·Р°СЂРїР»Р°С‚С‹ РїРѕ РјР°С€РёРЅРµ СЃРѕР·РґР°РЅР°' });
  });

  test('create returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().create({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update creates new version', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextVersion = jest.fn().mockResolvedValue(2);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextVersion }));
    const res = createRes();
    await load().update({ body: { id: 1, earned: 700 } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 2 }));
  });

  test('update returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().update({ body: { id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('delete soft-deletes record', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const findBy = jest.fn().mockResolvedValue([SC({ id: 4, version: 1 }), SC({ id: 4, version: 2 })]);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy });
    const res = createRes();
    await load().delete({ query: { id: '4' }, body: {} }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 3, is_deleted: true }));
  });

  test('delete returns 404 when not found', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), save: jest.fn(), findBy: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().delete({ query: { id: '999' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('delete returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn(), findBy: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().delete({ query: { id: '1' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('materials returns 0 when earned is null (|| 0 branch)', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([SC({ car_id: 2, salary_type: 'РњР°С‚РµСЂРёР°Р»С‹', earned: null })]) });
    const res = createRes();
    await load().materials({ query: { car_id: '2' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('getTotalSalary returns 0 when earned is null (|| 0 branch)', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([SC({ car_id: 3, earned: null })]) });
    const res = createRes();
    await load().getTotalSalary({ query: { car_id: '3' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('totalEmployeeEarned returns 0 when earned is null (|| 0 branch)', async () => {
    mockMultiRepo([SC({ employee_id: 5, car_id: 10, earned: null })], [CAR({ id: 10 })]);
    const res = createRes();
    await load().totalEmployeeEarned({ query: { employee_id: '5' } }, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('totalEarned returns 0 when earned is null (|| 0 branch)', async () => {
    mockMultiRepo([SC({ car_id: 10, earned: null })], [CAR({ id: 10 })]);
    const res = createRes();
    await load().totalEarned({}, res);
    expect(res.json).toHaveBeenCalledWith(0);
  });

  test('delete uses req.body.id when query.id is absent (?? branch)', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const findBy = jest.fn().mockResolvedValue([SC({ id: 8, version: 1 })]);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy });
    const res = createRes();
    await load().delete({ query: {}, body: { id: '8' } }, res);
    expect(findBy).toHaveBeenCalledWith({ id: 8, sto_id: 1 });
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ is_deleted: true }));
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// WORK-SCHEDULE CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('WorkScheduleController', () => {
  beforeEach(() => jest.resetModules());

  const SCHED = (o: any = {}) => ({ id: 1, employee_id: 1, work_date: '2026-04-01T00:00:00.000Z', work_hour_1: null, work_hour_2: null, work_hour_3: null, work_hour_4: null, work_hour_5: null, work_hour_6: null, work_hour_7: null, work_hour_8: null, ...o });

  function load() { return require('../../src/modules/work-schedule/work-schedule.service.ts').default; }

  test('getAll returns schedule sorted by date', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([SCHED({ id: 2, work_date: '2026-04-05' }), SCHED({ work_date: '2026-04-01' })]) });
    const res = createRes();
    await load().getAll({}, res);
    const r = res.json.mock.calls[0][0];
    expect(r[0].id).toBe(1);
    expect(r[1].id).toBe(2);
  });

  test('getAll returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getMaxId returns count - 1', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([SCHED(), SCHED({ id: 2 }), SCHED({ id: 3 })]) });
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

  test('getAllPagination slices schedule', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([1,2,3,4].map((id) => SCHED({ id, work_date: `2026-04-0${id}` }))) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '3', size: '2' } }, res);
    expect(res.json.mock.calls[0][0]).toHaveLength(2);
  });

  test('getAllPagination returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAllPagination({ query: { pageParam: '2', size: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getById returns entry', async () => {
    const findOneBy = jest.fn().mockResolvedValue(SCHED({ id: 5 }));
    mockDeps({ find: jest.fn().mockResolvedValue([]), findOneBy });
    const res = createRes();
    await load().getById({ query: { id: '5' } }, res);
    expect(findOneBy).toHaveBeenCalledWith({ id: 5 });
  });

  test('getById returns not-found message when entry missing', async () => {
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

  test('getByDate returns 400 when date missing', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    const res = createRes();
    await load().getByDate({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getByDate filters by date', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([SCHED({ work_date: '2026-04-01T10:00:00.000Z' }), SCHED({ id: 2, work_date: '2026-04-02T10:00:00.000Z' })]) });
    const res = createRes();
    await load().getByDate({ query: { date: '2026-04-01' } }, res);
    const r = res.json.mock.calls[0][0];
    expect(r).toHaveLength(1);
    expect(r[0].id).toBe(1);
  });

  test('getByDate calls res.json on error (not status)', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error('db')) });
    const res = createRes();
    await load().getByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalledWith(500);
  });

  test('create saves schedule entry', async () => {
    const create = jest.fn((p) => p);
    const save = jest.fn().mockResolvedValue(undefined);
    mockDeps({ find: jest.fn().mockResolvedValue([]), create, save });
    const res = createRes();
    await load().create({ body: { employee_id: 1, work_date: '2026-04-01' } }, res);
    expect(save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ message: 'Р Р°СЃРїРёСЃР°РЅРёРµ СЃРѕР·РґР°РЅРѕ' });
  });

  test('create returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), create: jest.fn(() => { throw new Error(); }), save: jest.fn() });
    const res = createRes();
    await load().create({ body: { employee_id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update updates schedule entry', async () => {
    const update = jest.fn().mockResolvedValue(undefined);
    mockDeps({ find: jest.fn().mockResolvedValue([]), update });
    const res = createRes();
    await load().update({ body: { id: 1, employee_id: 1, work_hour_1: 5 } }, res);
    expect(update).toHaveBeenCalledWith(1, expect.objectContaining({ work_hour_1: 5 }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р Р°СЃРїРёСЃР°РЅРёРµ РѕР±РЅРѕРІР»РµРЅРѕ' });
  });

  test('update returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), update: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().update({ body: { id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('delete removes entry by id', async () => {
    const deleteFn = jest.fn().mockResolvedValue(undefined);
    mockDeps({ find: jest.fn().mockResolvedValue([]), delete: deleteFn });
    const res = createRes();
    await load().delete({ query: { id: '3' }, body: {} }, res);
    expect(deleteFn).toHaveBeenCalledWith(3);
    expect(res.json).toHaveBeenCalledWith({ message: 'Р Р°СЃРїРёСЃР°РЅРёРµ СѓРґР°Р»РµРЅРѕ' });
  });

  test('delete returns 400 when id missing', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), delete: jest.fn() });
    const res = createRes();
    await load().delete({ query: {}, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('delete returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]), delete: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().delete({ query: { id: '1' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// WORK-DETAILS CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('WorkDetailsController', () => {
  beforeEach(() => { jest.resetModules(); jest.unmock('../../src/database/version-helpers'); });

  const WD = (o: any = {}) => ({ id: 1, version: 1, is_deleted: false, car_id: 1, name: 'Р Р°Р±РѕС‚Р°', repair_hours: 2, ...o });

  function load() { return require('../../src/modules/work-details/work-details.service.ts').default; }

  test('getAll returns latest work details', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([WD(), WD({ id: 2 })]) });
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

  test('getByCar filters by car_id', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([WD({ car_id: 1 }), WD({ id: 2, car_id: 2 })]) });
    const res = createRes();
    await load().getByCar({ query: { car_id: '1' } }, res);
    const r = res.json.mock.calls[0][0];
    expect(r).toHaveLength(1);
    expect(r[0].car_id).toBe(1);
  });

  test('getByCar returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getByCar({ query: { car_id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('create saves work detail with defaults', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextId = jest.fn().mockResolvedValue(12);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextId }));
    const res = createRes();
    await load().create({ body: { car_id: 1, name: 'Р РёС…С‚РѕРІРєР°' } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 12, version: 1, is_changed: false, is_deleted: null }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р Р°Р±РѕС‚Р° РґРѕР±Р°РІР»РµРЅР°' });
  });

  test('create returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().create({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update creates new version', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const nextVersion = jest.fn().mockResolvedValue(3);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save, findBy: jest.fn().mockResolvedValue([]) });
    jest.doMock('../../src/database/version-helpers', () => ({ ...jest.requireActual('../../src/database/version-helpers'), nextVersion }));
    const res = createRes();
    await load().update({ body: { id: 1, car_id: 1, name: 'Updated' } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ version: 3 }));
    expect(res.json).toHaveBeenCalledWith({ message: 'Р Р°Р±РѕС‚Р° РѕР±РЅРѕРІР»РµРЅР°' });
  });

  test('update returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    const res = createRes();
    await load().update({ body: { id: 1 } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// KPI CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('KpiController', () => {
  beforeEach(() => jest.resetModules());

  function load() { return require('../../src/modules/kpi/kpi.service.ts').default; }

  test('getAll returns kpi records', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([{ id: 1, kpi: 100 }]) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.json).toHaveBeenCalledWith([{ id: 1, kpi: 100 }]);
  });

  test('getAll returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update converts id/kpi to numbers', async () => {
    const update = jest.fn().mockResolvedValue(undefined);
    mockDeps({ update });
    const res = createRes();
    await load().update({ body: { id: '3', kpi: '120' } }, res);
    expect(update).toHaveBeenCalledWith({ id: 3, sto_id: 1 }, { kpi: 120 });
    expect(res.json).toHaveBeenCalledWith({ message: 'KPI РѕР±РЅРѕРІР»С‘РЅ' });
  });

  test('update returns 500 on error', async () => {
    mockDeps({ update: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().update({ body: { id: '1', kpi: '100' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// IMAGES CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('ImagesController', () => {
  beforeEach(() => jest.resetModules());

  function mockMinio(overrides: any = {}) {
    jest.doMock('../../src/modules/images/minio.service', () => ({
      imageKey: jest.fn((sto_id: number, id: number) => `sto_${sto_id}/${id}`),
      uploadImage: jest.fn().mockResolvedValue(undefined),
      getImageBuffer: jest.fn().mockResolvedValue(Buffer.from('img')),
      deleteImage: jest.fn().mockResolvedValue(undefined),
      ...overrides,
    }));
  }

  function load() { return require('../../src/modules/images/images.service.ts').default; }

  test('getAll returns all images', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([{ id: 1, mime: 'image/png', key: 'sto_1/1' }]) });
    mockMinio();
    const res = createRes();
    await load().getAll({}, res);
    expect(res.json).toHaveBeenCalledWith([{ id: 1, mime: 'image/png', key: 'sto_1/1' }]);
  });

  test('getAll returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    mockMinio();
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getById streams image from MinIO', async () => {
    const imgBuf = Buffer.from('abc');
    mockDeps({ findOneBy: jest.fn().mockResolvedValue({ id: 1, key: 'sto_1/1', mime: 'image/jpeg' }) });
    mockMinio({ getImageBuffer: jest.fn().mockResolvedValue(imgBuf) });
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'image/jpeg');
    expect(res.send).toHaveBeenCalledWith(imgBuf);
  });

  test('getById returns 404 when not found', async () => {
    mockDeps({ findOneBy: jest.fn().mockResolvedValue(null) });
    mockMinio();
    const res = createRes();
    await load().getById({ query: { id: '99' } }, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('getById returns 500 on error', async () => {
    mockDeps({ findOneBy: jest.fn().mockRejectedValue(new Error()) });
    mockMinio();
    const res = createRes();
    await load().getById({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('create returns 400 when file missing', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([]) });
    mockMinio();
    const res = createRes();
    await load().create({ query: {}, file: undefined }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('create uploads to MinIO and saves key', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const uploadImage = jest.fn().mockResolvedValue(undefined);
    mockDeps({ find: jest.fn().mockResolvedValue([{ id: 3 }]), save });
    mockMinio({ uploadImage });
    const res = createRes();
    await load().create({ query: {}, file: { buffer: Buffer.from('img'), mimetype: 'image/png' } }, res);
    expect(uploadImage).toHaveBeenCalledWith('sto_1/4', Buffer.from('img'), 'image/png');
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 4, key: 'sto_1/4', mime: 'image/png' }));
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Р¤РѕС‚РѕРіСЂР°С„РёСЏ СЃРѕР·РґР°РЅР°' }));
  });

  test('create assigns id=1 when no existing images (last.length === 0 branch)', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    mockDeps({ find: jest.fn().mockResolvedValue([]), save });
    mockMinio();
    const res = createRes();
    await load().create({ query: {}, file: { buffer: Buffer.from('new'), mimetype: 'image/jpeg' } }, res);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 1, mime: 'image/jpeg' }));
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Р¤РѕС‚РѕРіСЂР°С„РёСЏ СЃРѕР·РґР°РЅР°', id: 1 }));
  });

  test('create returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()), save: jest.fn() });
    mockMinio();
    const res = createRes();
    await load().create({ query: {}, file: { buffer: Buffer.from('x'), mimetype: 'image/png' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('update returns 400 when file missing', async () => {
    mockDeps({ update: jest.fn() });
    mockMinio();
    const res = createRes();
    await load().update({ query: { id: '1' }, file: undefined }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('update replaces MinIO object and updates DB', async () => {
    const update = jest.fn().mockResolvedValue(undefined);
    const uploadImage = jest.fn().mockResolvedValue(undefined);
    mockDeps({ update });
    mockMinio({ uploadImage });
    const res = createRes();
    await load().update({ query: { id: '2' }, file: { buffer: Buffer.from('new'), mimetype: 'image/jpeg' } }, res);
    expect(uploadImage).toHaveBeenCalledWith('sto_1/2', Buffer.from('new'), 'image/jpeg');
    expect(update).toHaveBeenCalledWith({ id: 2, sto_id: 1 }, { key: 'sto_1/2', mime: 'image/jpeg' });
    expect(res.json).toHaveBeenCalledWith({ message: 'Р¤РѕС‚РѕРіСЂР°С„РёСЏ РѕР±РЅРѕРІР»РµРЅР°' });
  });

  test('update returns 500 on error', async () => {
    mockDeps({ update: jest.fn().mockRejectedValue(new Error()) });
    mockMinio();
    const res = createRes();
    await load().update({ query: { id: '1' }, file: { buffer: Buffer.from('x'), mimetype: 'image/jpeg' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('delete returns 400 when id missing', async () => {
    mockDeps({ delete: jest.fn() });
    mockMinio();
    const res = createRes();
    await load().delete({ query: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('delete removes from MinIO and DB', async () => {
    const deleteFn = jest.fn().mockResolvedValue(undefined);
    const deleteImageFn = jest.fn().mockResolvedValue(undefined);
    mockDeps({ delete: deleteFn });
    mockMinio({ deleteImage: deleteImageFn });
    const res = createRes();
    await load().delete({ query: { id: '4' } }, res);
    expect(deleteImageFn).toHaveBeenCalledWith('sto_1/4');
    expect(deleteFn).toHaveBeenCalledWith({ id: 4, sto_id: 1 });
    expect(res.json).toHaveBeenCalledWith({ message: 'Р¤РѕС‚РѕРіСЂР°С„РёСЏ СѓРґР°Р»РµРЅР°' });
  });

  test('delete returns 500 on error', async () => {
    mockDeps({ delete: jest.fn().mockRejectedValue(new Error()) });
    mockMinio();
    const res = createRes();
    await load().delete({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
// CASH-TRANSACTIONS CONTROLLER
// в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
describe('CashTransactionsController', () => {
  beforeEach(() => jest.resetModules());

  function load() { return require('../../src/modules/cash-transactions/cash-transactions.service.ts').default; }

  test('getAll returns all transactions', async () => {
    mockDeps({ find: jest.fn().mockResolvedValue([{ id: 1, withdrawal: 500 }]) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.json).toHaveBeenCalledWith([{ id: 1, withdrawal: 500 }]);
  });

  test('getAll returns 500 on error', async () => {
    mockDeps({ find: jest.fn().mockRejectedValue(new Error()) });
    const res = createRes();
    await load().getAll({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('create stores user_id and current date', async () => {
    const create = jest.fn((p) => p);
    const save = jest.fn().mockResolvedValue(undefined);
    mockDeps({ create, save });
    const res = createRes();
    await load().create({ body: { withdrawal: 1000, info: 'СЃРЅСЏС‚РёРµ' } }, res);
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ user_id: 42, withdrawal: 1000, info: 'СЃРЅСЏС‚РёРµ' }));
    expect(save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ message: 'РўСЂР°РЅР·Р°РєС†РёСЏ СЃРѕР·РґР°РЅР°' });
  });

  test('create returns 500 on error', async () => {
    mockDeps({ create: jest.fn(() => { throw new Error(); }), save: jest.fn() });
    const res = createRes();
    await load().create({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});


