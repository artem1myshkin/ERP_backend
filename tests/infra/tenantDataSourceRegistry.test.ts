export {};

describe('tenantDataSource registry', () => {
  beforeEach(() => jest.resetModules());

  function loadWithMainDs(mainDs: any) {
    const KpiEntity = class KpiEntity {};
    jest.doMock('../../src/database/entities/Kpi.entity', () => ({ KpiEntity }));
    jest.doMock('typeorm', () => ({
      DataSource: jest.fn().mockImplementation(() => mainDs),
      Entity: () => () => {},
      PrimaryGeneratedColumn: () => () => {},
      Column: () => () => {},
      ManyToOne: () => () => {},
      JoinColumn: () => () => {},
      CreateDateColumn: () => () => {},
      UpdateDateColumn: () => () => {},
    }));
    // Mock all entity imports to avoid typeorm decorator processing
    const entityMock = () => ({ __esModule: true, default: class {} });
    const entityNames = ['User', 'STO', 'Car', 'Detail', 'Employee', 'Salary', 'SalaryCar', 'Cost', 'CarCost', 'Received', 'Schedule', 'WorkDetail', 'Image', 'CashTransaction'];
    for (const name of entityNames) {
      jest.doMock(`../../src/database/entities/${name}.entity`, () => ({ [`${name}Entity`]: class {} }));
    }
    jest.doMock('../../src/common/logging/app-logger', () => ({
      logInfo: jest.fn(),
      logError: jest.fn(),
    }));
    return require('../../src/database/main-data-source');
  }

  test('getTenantDS returns mainDataSource regardless of sto_id', () => {
    const mainDs = { isInitialized: true };
    const mod = loadWithMainDs(mainDs);
    expect(mod.getTenantDS(1)).toBe(mod.mainDataSource);
    expect(mod.getTenantDS(42)).toBe(mod.mainDataSource);
  });

  test('getTenantDS throws when DataSource is not initialized', () => {
    const mainDs = { isInitialized: false };
    const mod = loadWithMainDs(mainDs);
    expect(() => mod.getTenantDS(1)).toThrow('DataSource is not initialized');
  });

  test('getTenantDSCached returns mainDataSource when initialized', () => {
    const mainDs = { isInitialized: true };
    const mod = loadWithMainDs(mainDs);
    expect(mod.getTenantDSCached(99)).toBe(mod.mainDataSource);
  });

  test('getTenantDSCached returns undefined when not initialized', () => {
    const mainDs = { isInitialized: false };
    const mod = loadWithMainDs(mainDs);
    expect(mod.getTenantDSCached(1)).toBeUndefined();
  });

  test('provisionTenantDB seeds KPI rows for the new sto_id', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const KpiEntity = class KpiEntity {};
    jest.doMock('../../src/database/entities/Kpi.entity', () => ({ KpiEntity }));
    jest.doMock('typeorm', () => ({
      DataSource: jest.fn().mockImplementation(() => ({
        isInitialized: true,
        getRepository: jest.fn(() => ({ save })),
      })),
      Entity: () => () => {},
      PrimaryGeneratedColumn: () => () => {},
      Column: () => () => {},
      ManyToOne: () => () => {},
      JoinColumn: () => () => {},
      CreateDateColumn: () => () => {},
      UpdateDateColumn: () => () => {},
    }));
    const entityNames = ['User', 'STO', 'Car', 'Detail', 'Employee', 'Salary', 'SalaryCar', 'Cost', 'CarCost', 'Received', 'Schedule', 'WorkDetail', 'Image', 'CashTransaction'];
    for (const name of entityNames) {
      jest.doMock(`../../src/database/entities/${name}.entity`, () => ({ [`${name}Entity`]: class {} }));
    }
    jest.doMock('../../src/common/logging/app-logger', () => ({
      logInfo: jest.fn(),
      logError: jest.fn(),
    }));

    const mod = require('../../src/database/main-data-source');
    await mod.provisionTenantDB(7);

    expect(save).toHaveBeenCalledTimes(5);
    expect(save).toHaveBeenCalledWith({ id: 1, sto_id: 7, kpi: 100 });
    expect(save).toHaveBeenCalledWith({ id: 5, sto_id: 7, kpi: 100 });
  });
});
