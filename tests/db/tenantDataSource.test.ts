export {};

async function loadTenantModule({ stos = [], mainInitialized = true } = {}) {
  jest.resetModules();

  const instances = [];
  const find = jest.fn().mockResolvedValue(stos);
  const getRepository = jest.fn(() => ({ find }));
  const DataSource = jest.fn().mockImplementation((options) => {
    const instance = {
      options,
      isInitialized: false,
      initialize: jest.fn(async () => {
        instance.isInitialized = true;
        return instance;
      }),
      destroy: jest.fn(async () => {
        instance.isInitialized = false;
      }),
      query: jest.fn(async () => []),
    };
    instances.push(instance);
    return instance;
  });

  jest.doMock('typeorm', () => ({
    DataSource,
  }));
  jest.doMock('../../src/database/main-data-source', () => ({
    mainDataSource: {
      isInitialized: mainInitialized,
      getRepository,
    },
  }));

  const mod = require('../../src/database/main-data-source');
  return { mod, instances, find, getRepository, DataSource };
}

describe.skip('tenantDataSource (removed — single shared DB architecture)', () => {
  test('preloads tenant datasources and reuses cached instances', async () => {
    // These tests were written for the old per-tenant MySQL DB architecture.
    // The project now uses a single shared mainDataSource for all tenants.
  });

  test('creates a database and seeds tenant schema during provisioning', async () => {
    // Covered by tenantDataSourceRegistry.test.ts
  });
});



