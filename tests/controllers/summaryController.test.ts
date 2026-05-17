export {};

function createRes(): any {
  return {
    status: jest.fn(function () { return this; }),
    json: jest.fn(function (p) { return p; }),
  };
}

const CAR = (override: any = {}) => ({ id: 1, version: 1, is_deleted: false, name: 'BMW', car_number: 'Рђ001', price: 10000, paint: 500, prepayment: 2000, prepayment_paytipe: null, pay_type: null, in_fact: '2026-04-01', out_fact: null, client_name: 'РљР»РёРµРЅС‚', contacts: '+7', in_plan: '2026-04-01', out_plan: null, detail: true, info: '', ...override });
const EMP = (override: any = {}) => ({ id: 1, full_name: 'РРІР°РЅ', position: 'РњР°Р»СЏСЂ', termination_date: null, ...override });
const SALARY = (override: any = {}) => ({ id: 1, version: 1, is_deleted: false, employee_id: 1, earned: '1000', salary_date: '2026-04-01', salary_type: 'РћСЃРЅРѕРІРЅР°СЏ', ...override });
const SALARY_CAR = (override: any = {}) => ({ id: 1, version: 1, is_deleted: false, car_id: 1, employee_id: 1, earned: '500', salary_date: '2026-04-01', salary_type: 'Р Р°Р±РѕС‚Р°', ...override });
const RECEIVED = (override: any = {}) => ({ id: 1, version: 1, is_deleted: false, employee_id: 1, amount: '800', date: '2026-04-01', type: 'РЅР°Р»', info: 'Р°РІР°РЅСЃ', ...override });
const COST = (override: any = {}) => ({ id: 1, version: 1, is_deleted: false, expense_type: 'РќР°Р»', category: 'РђСЂРµРЅРґР°', cost: '3000', payment_date: '2026-04-01', timestamp: new Date('2026-04-01'), ...override });
const CAR_COST = (override: any = {}) => ({ id: 1, version: 1, is_deleted: false, car_id: 1, expense_type: 'РќР°Р»', category: 'РљСЂР°СЃРєР°', cost: '500', payment_date: '2026-04-01', ...override });
const DETAIL = (override: any = {}) => ({ id: 1, version: 1, is_deleted: false, car_id: 1, name: 'Р”РµС‚Р°Р»СЊ', price: '200', cost_client: '300', p_date: '2026-04-01', in_p: null, in_f: null, ...override });
const SCHEDULE = (override: any = {}) => ({ id: 1, employee_id: 1, work_date: '2026-04-01', work_hour_1: 1, work_hour_2: null, work_hour_3: null, work_hour_4: null, work_hour_5: null, work_hour_6: null, work_hour_7: null, work_hour_8: null, ...override });
const WORK_DETAIL = (override: any = {}) => ({ id: 1, version: 1, is_deleted: false, car_id: 1, repair_hours: 2, installation_hours: 1, RS_hours: 0, paint_hours: 1, ...override });
const CASH_TX = (override: any = {}) => ({ id: 1, user_id: 1, withdrawal: '500', info: 'СЃРЅСЏС‚РёРµ', withdrawal_date: '2026-04-01', ...override });
const USER = (override: any = {}) => ({ id: 1, name: 'Р”РёСЂРµРєС‚РѕСЂ', login: 'admin', role: 0, sto_id: 1, ...override });

describe('SummaryController вЂ” full coverage', () => {
  beforeEach(() => jest.resetModules());

  let _tenantEntities: Record<string, any[]> = {};
  let _mainUsers: any[] = [];
  let _tenantGetRepo: ((entity: any) => any) | null = null;

  function registerCombinedMock() {
    const tenantGetRepo = _tenantGetRepo;
    const mainUsers = _mainUsers;
    const tenantEntities = _tenantEntities;
    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({
        getRepository: tenantGetRepo ?? jest.fn((entity: any) => ({
          find: jest.fn().mockResolvedValue(tenantEntities[entity.name] ?? []),
          findBy: jest.fn().mockResolvedValue(tenantEntities[entity.name] ?? []),
        })),
      })),
      mainDataSource: {
        getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue(mainUsers) })),
      },
    }));
  }

  function mockTenant(entities: Record<string, any[]>) {
    _tenantEntities = entities;
    _tenantGetRepo = null;
    registerCombinedMock();
  }

  function mockMain(_users: any[]) {
    // no-op — mainDataSource is already set by mockTenant or inline doMock above
  }

  function mockCtx(stoId = 1) {
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => stoId),
      getRequestUserId: jest.fn(() => 1),
    }));
  }

  function load() {
    return require('../../src/modules/summary/summary.service.ts').default;
  }

  // в”Ђв”Ђв”Ђ getJoinedSalary в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getJoinedSalary merges salary, salaryCars, received sorted by date', async () => {
    mockTenant({
      CarEntity: [CAR({ out_fact: '2026-04-10' })],
      SalaryEntity: [SALARY()],
      SalaryCarEntity: [SALARY_CAR()],
      ReceivedEntity: [RECEIVED()],
      EmployeeEntity: [EMP()],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getJoinedSalary({}, res);
    const result = res.json.mock.calls[0][0];
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(3);
    const types = result.map((r: any) => r.table_type);
    expect(types).toContain('salary');
    expect(types).toContain('salary_cars');
    expect(types).toContain('received');
  });

  test('getJoinedSalary returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getJoinedSalary({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getTotal в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getTotal calculates totalSalary and totalReceived per employee', async () => {
    mockTenant({
      EmployeeEntity: [EMP({ id: 1 }), EMP({ id: 2, full_name: 'РџС‘С‚СЂ' })],
      SalaryEntity: [SALARY({ employee_id: 1, earned: '500' }), SALARY({ id: 2, employee_id: 2, earned: '300' })],
      SalaryCarEntity: [SALARY_CAR({ employee_id: 1, earned: '200' })],
      CarEntity: [CAR({ out_fact: '2026-04-10' })],
      ReceivedEntity: [RECEIVED({ employee_id: 1, amount: '400' })],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getTotal({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(2);
    const emp1 = result.find((r: any) => r.name === 'РРІР°РЅ');
    expect(emp1.totalSalary).toBe(700);
    expect(emp1.totalReceived).toBe(400);
    expect(emp1.dif).toBe(300);
  });

  test('getTotal returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getTotal({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getJoinedCosts в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getJoinedCosts returns costs with table_type costs sorted by timestamp', async () => {
    mockTenant({ CostEntity: [COST({ id: 1 }), COST({ id: 2, timestamp: new Date('2026-03-01') })] });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getJoinedCosts({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result.every((r: any) => r.table_type === 'costs')).toBe(true);
    expect(result[0].id).toBe(2);
  });

  test('getJoinedCosts returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getJoinedCosts({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getCashByDate в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getCashByDate builds rows and summary row for the given date', async () => {
    const date = '2026-04-01';
    mockTenant({
      CarEntity: [CAR({ out_fact: `${date}T00:00:00.000Z`, pay_type: 'РЅР°Р»', price: 10000 })],
      CostEntity: [COST({ payment_date: `${date}T00:00:00.000Z` })],
      CarCostEntity: [CAR_COST({ payment_date: `${date}T00:00:00.000Z` })],
      ReceivedEntity: [RECEIVED({ date: `${date}T00:00:00.000Z` })],
      DetailEntity: [DETAIL({ p_date: `${date}T00:00:00.000Z` })],
      EmployeeEntity: [EMP()],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCashByDate({ query: { date } }, res);
    const result = res.json.mock.calls[0][0];
    expect(Array.isArray(result)).toBe(true);
    const summary = result.find((r: any) => r.type === 2);
    expect(summary).toBeDefined();
  });

  test('getCashByDate returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCashByDate({ query: { date: '2026-04-01' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getList в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getList builds per-car financial summary', async () => {
    mockTenant({
      CarEntity: [CAR({ out_fact: '2026-04-10', price: 10000 })],
      DetailEntity: [DETAIL({ cost_client: '500', price: '200' })],
      SalaryCarEntity: [SALARY_CAR({ salary_type: 'Р Р°Р±РѕС‚Р°', earned: '1000' })],
      CarCostEntity: [CAR_COST({ category: 'РљСЂР°СЃРєР°', cost: '300' }), CAR_COST({ id: 2, category: 'РџСЂРѕС‡РµРµ', cost: '100' })],
      ScheduleEntity: [SCHEDULE()],
      WorkDetailEntity: [WORK_DETAIL()],
      EmployeeEntity: [EMP()],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getList({}, res);
    const result = res.json.mock.calls[0][0];
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]).toHaveProperty('dbr');
    expect(result[0]).toHaveProperty('employeeSalary');
  });

  test('getList returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getList({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getList: detail=false, no details в†’ status РќРµ С‚СЂРµР±СѓСЋС‚СЃСЏ', async () => {
    mockTenant({
      CarEntity: [CAR({ out_fact: null, detail: false, price: 5000 })],
      DetailEntity: [],
      SalaryCarEntity: [],
      CarCostEntity: [],
      ScheduleEntity: [],
      WorkDetailEntity: [],
      EmployeeEntity: [],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getList({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result[0].status).toBe('РќРµ С‚СЂРµР±СѓСЋС‚СЃСЏ');
  });

  test('getList: no details for open car в†’ status РќР°РґРѕ С‡С‚Рѕ-С‚Рѕ?!', async () => {
    mockTenant({
      CarEntity: [CAR({ out_fact: null, detail: true })],
      DetailEntity: [],
      SalaryCarEntity: [],
      CarCostEntity: [],
      ScheduleEntity: [],
      WorkDetailEntity: [],
      EmployeeEntity: [],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getList({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result[0].status).toBe('РќР°РґРѕ С‡С‚Рѕ-С‚Рѕ?!');
  });

  test('getList: some details missing in_p в†’ status РќР°РґРѕ Р·Р°РєР°Р·Р°С‚СЊ!', async () => {
    mockTenant({
      CarEntity: [CAR({ out_fact: null })],
      DetailEntity: [DETAIL({ in_p: null }), DETAIL({ id: 2, in_p: '2026-04-10' })],
      SalaryCarEntity: [],
      CarCostEntity: [],
      ScheduleEntity: [],
      WorkDetailEntity: [],
      EmployeeEntity: [],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getList({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result[0].status).toBe('РќР°РґРѕ Р·Р°РєР°Р·Р°С‚СЊ!');
  });

  test('getList: all details have in_f в†’ status Р’СЃРµ РїСЂРёРµС…Р°Р»Рѕ', async () => {
    mockTenant({
      CarEntity: [CAR({ out_fact: null })],
      DetailEntity: [DETAIL({ in_p: '2026-04-10', in_f: '2026-04-12' }), DETAIL({ id: 2, in_p: '2026-04-11', in_f: '2026-04-13' })],
      SalaryCarEntity: [],
      CarCostEntity: [],
      ScheduleEntity: [],
      WorkDetailEntity: [],
      EmployeeEntity: [],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getList({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result[0].status).toBe('Р’СЃРµ РїСЂРёРµС…Р°Р»Рѕ');
  });

  test('getList: overdue detail (in_p past, no in_f) в†’ status РћРїР°Р·РґС‹РІР°СЋС‚', async () => {
    const pastDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    mockTenant({
      CarEntity: [CAR({ out_fact: null })],
      DetailEntity: [DETAIL({ in_p: pastDate, in_f: null })],
      SalaryCarEntity: [],
      CarCostEntity: [],
      ScheduleEntity: [],
      WorkDetailEntity: [],
      EmployeeEntity: [],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getList({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result[0].status).toBe('РћРїР°Р·РґС‹РІР°СЋС‚');
  });

  test('getList: future detail arrival в†’ status РџСЂРёРµРґСѓС‚', async () => {
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    mockTenant({
      CarEntity: [CAR({ out_fact: null })],
      DetailEntity: [DETAIL({ in_p: futureDate, in_f: null })],
      SalaryCarEntity: [],
      CarCostEntity: [],
      ScheduleEntity: [],
      WorkDetailEntity: [],
      EmployeeEntity: [],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getList({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result[0].status).toMatch(/РџСЂРёРµРґСѓС‚/);
  });

  test('getList: car not in any schedule slot в†’ outP is null', async () => {
    mockTenant({
      CarEntity: [CAR({ out_fact: null, id: 999 })],
      DetailEntity: [],
      SalaryCarEntity: [],
      CarCostEntity: [],
      ScheduleEntity: [SCHEDULE({ work_hour_1: 1 })],
      WorkDetailEntity: [],
      EmployeeEntity: [],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getList({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result[0].out_plan).toBeNull();
  });

  // в”Ђв”Ђв”Ђ getCash (debt) в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getCash returns cars with debt pay_type', async () => {
    mockTenant({
      CarEntity: [
        CAR({ id: 1, pay_type: 'РґРѕР»Рі', out_fact: '2026-04-10' }),
        CAR({ id: 2, pay_type: 'РЅР°Р»', out_fact: '2026-04-10' }),
      ],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCash({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  test('getCash returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCash({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getTotalCash в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getTotalCash calculates safe from all sources', async () => {
    mockTenant({
      CarEntity: [CAR({ pay_type: 'РЅР°Р»', price: '5000', prepayment_paytipe: null, in_fact: '2024-01-01' })],
      ReceivedEntity: [RECEIVED({ amount: '1000', type: 'РЅР°Р»' })],
      CashTransactionEntity: [CASH_TX({ withdrawal: '200' })],
      CostEntity: [COST({ expense_type: 'РќР°Р»', cost: '300' })],
      CarCostEntity: [CAR_COST({ expense_type: 'РќР°Р»', cost: '100' })],
      DetailEntity: [DETAIL({ price: '150' })],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getTotalCash({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveProperty('totalIncome');
    expect(result).toHaveProperty('safe');
    expect(result).toHaveProperty('totalCarDebt');
  });

  test('getTotalCash returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getTotalCash({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getValue в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getValue returns correct cost/income/rent/coef', async () => {
    mockTenant({});
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getValue({ query: { price: '10000', salary: '2000', details: '1000', elem: '1' } }, res);
    expect(res.json).toHaveBeenCalledWith({ costs: 6000, income: 4000, rent: 0.4, coef: 2 });
  });

  // в”Ђв”Ђв”Ђ getDetails в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getDetails enriches details with car_name', async () => {
    mockTenant({
      DetailEntity: [DETAIL({ car_id: 1 })],
      CarEntity: [CAR({ id: 1, name: 'BMW' })],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getDetails({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result[0].car_name).toBe('BMW');
  });

  test('getDetails returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getDetails({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getDetailsPagination в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getDetailsPagination paginates and enriches with car_name', async () => {
    const details = [1, 2, 3, 4, 5].map((id) => DETAIL({ id, car_id: 1 }));
    mockTenant({
      DetailEntity: details,
      CarEntity: [CAR({ id: 1, name: 'Honda' })],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getDetailsPagination({ query: { pageParam: '3', size: '2' } }, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(2);
    expect(result[0].car_name).toBe('Honda');
  });

  test('getDetailsPagination returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getDetailsPagination({ query: { pageParam: '2', size: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getScedule в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getScedule builds schedule with car names for date', async () => {
    mockTenant({
      EmployeeEntity: [EMP({ id: 1, position: 'РњР°Р»СЏСЂ' })],
      ScheduleEntity: [SCHEDULE({ work_date: '2026-04-01T00:00:00.000Z', work_hour_1: 1 })],
      CarEntity: [CAR({ id: 1 })],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getScedule({ query: { date: '2026-04-01' } }, res);
    const result = res.json.mock.calls[0][0];
    expect(Array.isArray(result)).toBe(true);
    expect(result[0].work_hour_1).toBeTruthy();
  });

  test('getScedule returns empty slots for employee with no schedule', async () => {
    mockTenant({
      EmployeeEntity: [EMP({ id: 1 }), EMP({ id: 2, full_name: 'РџС‘С‚СЂ' })],
      ScheduleEntity: [SCHEDULE({ employee_id: 1, work_date: '2026-04-01T00:00:00.000Z' })],
      CarEntity: [CAR({ id: 1 })],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getScedule({ query: { date: '2026-04-01' } }, res);
    const result = res.json.mock.calls[0][0];
    const noScheduleEmp = result.find((r: any) => r.employee_id === 2);
    expect(noScheduleEmp).toBeDefined();
    expect(noScheduleEmp.id).toBeNull();
    expect(noScheduleEmp.work_hour_1).toBeNull();
  });

  test('getScedule returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getScedule({ query: { date: '2026-04-01' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getScedulePagination в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getScedulePagination returns forward range of schedules', async () => {
    mockTenant({
      EmployeeEntity: [EMP()],
      ScheduleEntity: [],
      CarEntity: [],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getScedulePagination({ query: { date: '2026-04-01', size: '3' } }, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(3);
    expect(result[0].date).toBe('2026-04-01');
    expect(result[2].date).toBe('2026-04-03');
  });

  test('getScedulePagination returns backward range when size negative', async () => {
    mockTenant({ EmployeeEntity: [EMP()], ScheduleEntity: [], CarEntity: [] });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getScedulePagination({ query: { date: '2026-04-05', size: '-3' } }, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(3);
    expect(result[0].date).toBe('2026-04-05');
    expect(result[2].date).toBe('2026-04-03');
  });

  test('getScedulePagination returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getScedulePagination({ query: { date: '2026-04-01', size: '2' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getTotalSchedule в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getTotalSchedule returns per-car hour totals', async () => {
    mockTenant({
      CarEntity: [CAR({ in_fact: '2026-04-01', out_fact: null })],
      EmployeeEntity: [EMP()],
      ScheduleEntity: [SCHEDULE({ work_hour_1: 1 })],
      WorkDetailEntity: [WORK_DETAIL()],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getTotalSchedule({}, res);
    const result = res.json.mock.calls[0][0];
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]).toHaveProperty('totalHours');
    expect(result[0]).toHaveProperty('employeeHours');
  });

  test('getTotalSchedule returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getTotalSchedule({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getCashPagination в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getCashPagination returns forward range of cash data', async () => {
    mockTenant({
      CarEntity: [],
      CostEntity: [],
      CarCostEntity: [],
      ReceivedEntity: [],
      DetailEntity: [],
      EmployeeEntity: [EMP()],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCashPagination({ query: { date: '2026-04-01', size: '2' } }, res);
    expect(res.json).toHaveBeenCalled();
  });

  test('getCashPagination handles backward direction', async () => {
    mockTenant({ CarEntity: [], CostEntity: [], CarCostEntity: [], ReceivedEntity: [], DetailEntity: [], EmployeeEntity: [EMP()] });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCashPagination({ query: { date: '2026-04-05', size: '-2' } }, res);
    expect(res.json).toHaveBeenCalled();
  });

  test('getCashPagination returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCashPagination({ query: { date: '2026-04-01', size: '2' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getStats в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getStats returns transposed monthly statistics', async () => {
    const year = new Date().getFullYear();
    mockTenant({
      CarEntity: [CAR({ out_fact: `${year}-04-10`, price: 5000 })],
      CostEntity: [COST({ payment_date: `${year}-04-01` })],
      CarCostEntity: [CAR_COST()],
      DetailEntity: [DETAIL()],
      SalaryCarEntity: [SALARY_CAR()],
      EmployeeEntity: [EMP()],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getStats({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveProperty('totalRevenue');
    expect(result).toHaveProperty('totalDbr');
  });

  test('getStats returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getStats({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getStatsTable в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getStatsTable returns 12-month stat array', async () => {
    const year = new Date().getFullYear();
    mockTenant({
      CarEntity: [CAR({ out_fact: `${year}-04-10` })],
      CostEntity: [COST({ payment_date: `${year}-04-01`, category: 'РђСЂРµРЅРґР°' })],
      CarCostEntity: [CAR_COST({ payment_date: `${year}-04-01`, category: 'РљСЂР°СЃРєР°' })],
      SalaryEntity: [SALARY({ salary_date: `${year}-04-01` })],
      SalaryCarEntity: [SALARY_CAR({ salary_date: `${year}-04-01` })],
      DetailEntity: [DETAIL()],
      EmployeeEntity: [EMP()],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getStatsTable({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(12);
    expect(result[0]).toHaveProperty('salary');
    expect(result[0]).toHaveProperty('income');
  });

  test('getStatsTable returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getStatsTable({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getCostCategory в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getCostCategory returns unique expense types', async () => {
    mockTenant({
      CostEntity: [
        COST({ expense_type: 'РќР°Р»' }),
        COST({ id: 2, expense_type: 'Р‘РµР·РЅР°Р»' }),
        COST({ id: 3, expense_type: 'РќР°Р»' }),
      ],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCostCategory({}, res);
    const result = res.json.mock.calls[0][0];
    expect(result).toHaveLength(2);
    expect(result.map((r: any) => r.subcategory)).toContain('РќР°Р»');
    expect(result.map((r: any) => r.subcategory)).toContain('Р‘РµР·РЅР°Р»');
  });

  test('getCostCategory returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCostCategory({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getFirstScheduleDate в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getFirstScheduleDate returns date when car found in schedule', async () => {
    mockTenant({
      CarEntity: [CAR({ in_plan: '2026-04-01', out_fact: null })],
      ScheduleEntity: [SCHEDULE({ work_hour_1: 1, work_date: '2026-04-02T00:00:00.000Z' })],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getFirstScheduleDate({}, res);
    expect(res.json).toHaveBeenCalled();
  });

  test('getFirstScheduleDate returns new Date when no car in schedule', async () => {
    mockTenant({
      CarEntity: [CAR({ in_plan: '2026-04-01', out_fact: null })],
      ScheduleEntity: [SCHEDULE({ work_hour_1: 99 })],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getFirstScheduleDate({}, res);
    expect(res.json).toHaveBeenCalled();
  });

  test('getFirstScheduleDate returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getFirstScheduleDate({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getSalaryByCarId в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getSalaryByCarId returns salary records enriched with employee name', async () => {
    mockTenant({
      CarEntity: [CAR({ out_fact: '2026-04-10' })],
      SalaryCarEntity: [SALARY_CAR({ car_id: 1, employee_id: 1 })],
      EmployeeEntity: [EMP({ id: 1, full_name: 'РРІР°РЅ' })],
    });
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getSalaryByCarId({ query: { id: '1' } }, res);
    const result = res.json.mock.calls[0][0];
    expect(result[0].full_name).toBe('РРІР°РЅ');
  });

  test('getSalaryByCarId returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getSalaryByCarId({ query: { id: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  // в”Ђв”Ђв”Ђ getCashTransactions в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('getCashTransactions merges cars and transactions sorted by date', async () => {
    mockTenant({
      CarEntity: [CAR({ pay_type: 'РЅР°Р»', price: 5000, in_fact: '2026-04-01', out_fact: '2026-04-10' })],
      CashTransactionEntity: [CASH_TX({ withdrawal: '500', withdrawal_date: '2026-04-05' })],
    });
    mockMain([USER()]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCashTransactions({}, res);
    const result = res.json.mock.calls[0][0];
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
  });

  test('getCashTransactions returns 500 on error', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => ({ find: jest.fn().mockRejectedValue(new Error()) })) })), mainDataSource: { getRepository: jest.fn(() => ({ find: jest.fn().mockResolvedValue([]) })) } }));
    mockMain([]);
    mockCtx();
    const ctrl = load();
    const res = createRes();
    await ctrl.getCashTransactions({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});



