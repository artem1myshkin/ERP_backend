export {};

function createResponse(): any {
  return {
    status: jest.fn(function status() {
      return this;
    }),
    json: jest.fn(function json(payload) {
      return payload;
    }),
  };
}

describe('STOController', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('creates STO and provisions KPI rows for the new STO', async () => {
    const sto = { id: 12, db_name: 'tenant_new', name: 'Service' };
    const repo = {
      create: jest.fn(() => sto),
      save: jest.fn().mockResolvedValue(sto),
    };
    const getRepository = jest.fn(() => repo);
    const provisionTenantDB = jest.fn().mockResolvedValue(undefined);

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: { getRepository },
      provisionTenantDB,
    }));

    const controller = require('../../src/modules/sto/sto.service').default;
    const res = createResponse();

    await controller.create({ body: { db_name: 'tenant_new', name: 'Service' } }, res);

    expect(repo.save).toHaveBeenCalledWith(sto);
    expect(provisionTenantDB).toHaveBeenCalledWith(12);
    expect(res.json).toHaveBeenCalled();
  });
});


