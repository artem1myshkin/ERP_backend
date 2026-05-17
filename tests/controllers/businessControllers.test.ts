export {};

function createResponse(): any {
  return {
    headers: {},
    status: jest.fn(function status() {
      return this;
    }),
    json: jest.fn(function json(payload) {
      return payload;
    }),
    send: jest.fn(function send(payload) {
      return payload;
    }),
    setHeader: jest.fn(function setHeader(name, value) {
      this.headers[name] = value;
    }),
  };
}

describe('business controllers', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('KPI update converts values to numbers', async () => {
    const repo = { update: jest.fn().mockResolvedValue(undefined) };
    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));

    const controller = require('../../src/modules/kpi/kpi.service.ts').default;
    const res = createResponse();

    await controller.update({ body: { id: '2', kpi: '150' } }, res);

    expect(repo.update).toHaveBeenCalledWith({ id: 2, sto_id: 3 }, { kpi: 150 });
    expect(res.json).toHaveBeenCalled();
  });

  test('CashTransactionsController create stores request user and timestamp', async () => {
    const create = jest.fn((payload) => payload);
    const save = jest.fn().mockResolvedValue(undefined);
    const repo = { create, save };
    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(() => 17),
    }));

    const controller = require('../../src/modules/cash-transactions/cash-transactions.service.ts').default;
    const res = createResponse();

    await controller.create({ body: { withdrawal: 400, info: 'cash out' } }, res);

    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      user_id: 17,
      withdrawal: 400,
      info: 'cash out',
    }));
    expect(save).toHaveBeenCalled();
  });

  test('EmployeesController getWorkers keeps only active worker positions', async () => {
    const repo = {
      find: jest.fn().mockResolvedValue([
        { id: 1, full_name: 'Painter', position: 'РњР°Р»СЏСЂ', termination_date: null },
        { id: 2, full_name: 'Director', position: 'Р”РёСЂРµРєС‚РѕСЂ', termination_date: null },
        { id: 3, full_name: 'Former', position: 'РЎР»РµСЃР°СЂСЊ', termination_date: '2026-01-01' },
      ]),
    };
    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));

    const controller = require('../../src/modules/employees/employees.service.ts').default;
    const res = createResponse();

    await controller.getWorkers({}, res);

    expect(res.json).toHaveBeenCalledWith([
      { id: 1, full_name: 'Painter', position: 'РњР°Р»СЏСЂ', termination_date: null },
    ]);
  });

  test('DetailsController createCount creates requested number of records', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const repo = { save };
    const nextId = jest.fn()
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(3);

    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(() => 17),
    }));
    jest.doMock('../../src/database/version-helpers', () => {
      const actual = jest.requireActual('../../src/database/version-helpers');
      return { ...actual, nextId };
    });

    const controller = require('../../src/modules/details/details.service.ts').default;
    const res = createResponse();

    await controller.createCount({
      body: {
        car_id: 1,
        name: 'Part',
        p_date: '2026-04-01',
        in_p: '2026-04-02',
        in_f: '2026-04-03',
        count: 3,
      },
    }, res);

    expect(nextId).toHaveBeenCalledTimes(3);
    expect(save).toHaveBeenCalledTimes(3);
    expect(res.json).toHaveBeenCalled();
  });

  test('DetailsController getStatus returns empty string for closed car', async () => {
    const detailRepo = {
      find: jest.fn().mockResolvedValue([]),
    };
    const carRepo = {
      find: jest.fn().mockResolvedValue([{ id: 1, version: 1, is_deleted: false, out_fact: '2026-04-01', detail: true }]),
    };
    const getRepository = jest.fn((entity) => entity.name === 'CarEntity' ? carRepo : detailRepo);

    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));

    const controller = require('../../src/modules/details/details.service.ts').default;
    const res = createResponse();

    await controller.getStatus({ query: { id: '1' } }, res);

    expect(res.json).toHaveBeenCalledWith('');
  });

  test('ImagesController getById streams binary file when image exists', async () => {
    const imgBuf = Buffer.from('123');
    const repo = {
      findOneBy: jest.fn().mockResolvedValue({ id: 4, key: 'sto_3/4', mime: 'image/png' }),
    };
    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));
    jest.doMock('../../src/modules/images/minio.service', () => ({
      imageKey: jest.fn((sto_id: number, id: number) => `sto_${sto_id}/${id}`),
      getImageBuffer: jest.fn().mockResolvedValue(imgBuf),
      uploadImage: jest.fn().mockResolvedValue(undefined),
      deleteImage: jest.fn().mockResolvedValue(undefined),
    }));

    const controller = require('../../src/modules/images/images.service.ts').default;
    const res = createResponse();

    await controller.getById({ query: { id: '4' } }, res);

    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'image/png');
    expect(res.send).toHaveBeenCalledWith(imgBuf);
  });

  test('ReceivedController delete creates deleted next version', async () => {
    const repo = {
      findBy: jest.fn().mockResolvedValue([{ id: 5, version: 1 }, { id: 5, version: 3, amount: 100 }]),
      save: jest.fn().mockResolvedValue(undefined),
    };
    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));

    const controller = require('../../src/modules/received/received.service.ts').default;
    const res = createResponse();

    await controller.delete({ query: { id: '5' }, body: {} }, res);

    expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({ id: 5, version: 4, is_deleted: true }));
  });

  test('SalaryCarsController totalEarned sums only finished cars', async () => {
    const salaryRepo = {
      find: jest.fn().mockResolvedValue([
        { id: 1, version: 1, is_deleted: false, car_id: 10, earned: '100' },
        { id: 2, version: 1, is_deleted: false, car_id: 11, earned: '50' },
      ]),
    };
    const carRepo = {
      find: jest.fn().mockResolvedValue([
        { id: 10, version: 1, is_deleted: false, out_fact: '2026-04-01' },
        { id: 11, version: 1, is_deleted: false, out_fact: null },
      ]),
    };
    const getRepository = jest.fn((entity) => entity.name === 'CarEntity' ? carRepo : salaryRepo);

    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));

    const controller = require('../../src/modules/salary-cars/salary-cars.service.ts').default;
    const res = createResponse();

    await controller.totalEarned({}, res);

    expect(res.json).toHaveBeenCalledWith(100);
  });

  test('SalaryController totalEmployeeEarned sums employee earnings', async () => {
    const repo = {
      find: jest.fn().mockResolvedValue([
        { id: 1, version: 1, is_deleted: false, employee_id: 7, earned: '100' },
        { id: 2, version: 1, is_deleted: false, employee_id: 7, earned: '40' },
        { id: 3, version: 1, is_deleted: false, employee_id: 8, earned: '20' },
      ]),
    };

    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));

    const controller = require('../../src/modules/salary/salary.service.ts').default;
    const res = createResponse();

    await controller.totalEmployeeEarned({ query: { employee_id: '7' } }, res);

    expect(res.json).toHaveBeenCalledWith(140);
  });

  test('CostsController update keeps original timestamp from current record', async () => {
    const repo = {
      save: jest.fn().mockResolvedValue(undefined),
    };
    const currentRecord = jest.fn().mockResolvedValue({ id: 4, version: 2, timestamp: new Date('2026-01-01') });

    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));
    jest.doMock('../../src/database/version-helpers', () => {
      const actual = jest.requireActual('../../src/database/version-helpers');
      return { ...actual, currentRecord };
    });

    const controller = require('../../src/modules/costs/costs.service.ts').default;
    const res = createResponse();

    await controller.update({ body: { id: 4, cost: 300 } }, res);

    expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({
      id: 4,
      version: 3,
      timestamp: new Date('2026-01-01'),
    }));
  });

  test('CarCostsController delete marks current record as deleted', async () => {
    const repo = {
      save: jest.fn().mockResolvedValue(undefined),
    };
    const currentRecord = jest.fn().mockResolvedValue({ id: 8, version: 2, timestamp: new Date('2026-01-01') });

    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));
    jest.doMock('../../src/database/version-helpers', () => {
      const actual = jest.requireActual('../../src/database/version-helpers');
      return { ...actual, currentRecord };
    });

    const controller = require('../../src/modules/car-costs/car-costs.service.ts').default;
    const res = createResponse();

    await controller.delete({ query: { id: '8' }, body: {} }, res);

    expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({ id: 8, version: 3, is_deleted: true }));
  });

  test('WorkDetailsController create applies default flags', async () => {
    const repo = {
      save: jest.fn().mockResolvedValue(undefined),
    };
    const nextId = jest.fn().mockResolvedValue(12);

    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));
    jest.doMock('../../src/database/version-helpers', () => {
      const actual = jest.requireActual('../../src/database/version-helpers');
      return { ...actual, nextId };
    });

    const controller = require('../../src/modules/work-details/work-details.service.ts').default;
    const res = createResponse();

    await controller.create({ body: { car_id: 1, name: 'Work' } }, res);

    expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({
      id: 12,
      version: 1,
      is_changed: false,
      is_deleted: null,
    }));
  });

  test('WorkScheduleController getByDate matches the requested day only', async () => {
    const repo = {
      find: jest.fn().mockResolvedValue([
        { id: 1, work_date: '2026-04-01T10:00:00.000Z' },
        { id: 2, work_date: '2026-04-02T10:00:00.000Z' },
      ]),
    };
    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(() => ({ getRepository: jest.fn(() => repo) })),
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));

    const controller = require('../../src/modules/work-schedule/work-schedule.service.ts').default;
    const res = createResponse();

    await controller.getByDate({ query: { date: '2026-04-01' } }, res);

    expect(res.json).toHaveBeenCalledWith([{ id: 1, work_date: '2026-04-01T10:00:00.000Z' }]);
  });

  test('SummaryController getValue calculates cost and income metrics', async () => {
    const controller = require('../../src/modules/summary/summary.service.ts').default;
    const res = createResponse();

    await controller.getValue({ query: { price: '1000', salary: '200', details: '100', elem: '2' } }, res);

    expect(res.json).toHaveBeenCalledWith({
      costs: 6300,
      income: -5300,
      rent: -5.3,
      coef: -26.5,
    });
  });

  test('OrderController sends html from model service', async () => {
    const act = jest.fn().mockResolvedValue('<html>doc</html>');
    jest.doMock('../../src/modules/order/order-document.service', () => ({
      __esModule: true,
      default: { act, list: jest.fn(), order_outfit: jest.fn() },
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => 3),
      getRequestUserId: jest.fn(),
    }));
    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS: jest.fn(),
    }));

    const controller = require('../../src/modules/order/order.service.ts').default;
    const res = createResponse();

    await controller.act({ body: { car: 'BMW' } }, res);

    expect(act).toHaveBeenCalledWith(3, 'BMW', undefined, undefined, undefined, undefined, undefined, undefined);
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'text/html');
    expect(res.send).toHaveBeenCalledWith('<html>doc</html>');
  });
});





