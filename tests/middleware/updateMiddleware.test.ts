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

describe('updateMiddleware', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('allows non-role-2 users without extra checks', async () => {
    const attachRequestContext = jest.fn(() => ({ roles: 1, db_name: 3, id: 7 }));
    const getRequestTenantDataSource = jest.fn();

    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext,
      getRequestTenantDataSource,
    }));

    const middleware = require('../../src/common/middleware/update.middleware').default('cars');
    const req = { method: 'PUT', body: { id: 1, price: 100 } };
    const res = createResponse();
    const next = jest.fn();

    await middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(getRequestTenantDataSource).not.toHaveBeenCalled();
  });

  test('blocks role-2 users when protected value changes', async () => {
    const repo = {
      findBy: jest.fn().mockResolvedValue([{ id: 1, version: 2, price: 300 }]),
    };
    const ds = {
      entityMetadatas: [{ name: 'CarEntity', target: 'CarEntity' }],
      getRepository: jest.fn(() => repo),
    };

    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => ({ roles: 2, db_name: 3, id: 7 })),
      getRequestTenantDataSource: jest.fn(() => ds),
    }));

    const middleware = require('../../src/common/middleware/update.middleware').default('cars');
    const req = { method: 'PUT', body: { id: 1, price: 500 } };
    const res = createResponse();
    const next = jest.fn();

    await middleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalled();
  });

  test('allows role-2 users when protected value did not change', async () => {
    const repo = {
      findBy: jest.fn().mockResolvedValue([{ id: 1, version: 2, cost: 150 }]),
    };
    const ds = {
      entityMetadatas: [{ name: 'CostEntity', target: 'CostEntity' }],
      getRepository: jest.fn(() => repo),
    };

    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => ({ roles: 2, db_name: 3, id: 7 })),
      getRequestTenantDataSource: jest.fn(() => ds),
    }));

    const middleware = require('../../src/common/middleware/update.middleware').default('costs');
    const req = { method: 'PUT', body: { id: 1, cost: 150 } };
    const res = createResponse();
    const next = jest.fn();

    await middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
  });

  test('passes through on OPTIONS request', async () => {
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(),
      getRequestTenantDataSource: jest.fn(),
    }));
    const middleware = require('../../src/common/middleware/update.middleware').default('cars');
    const next = jest.fn();
    await middleware({ method: 'OPTIONS', body: {} }, createResponse(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('passes through when table is unknown (entityName not in map)', async () => {
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => ({ roles: 2, db_name: 3, id: 7 })),
      getRequestTenantDataSource: jest.fn(() => ({ entityMetadatas: [] })),
    }));
    const middleware = require('../../src/common/middleware/update.middleware').default('unknown_table');
    const next = jest.fn();
    await middleware({ method: 'PUT', body: { id: 1 } }, createResponse(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('passes through when entity metadata not found', async () => {
    const ds = { entityMetadatas: [], getRepository: jest.fn() };
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => ({ roles: 2, db_name: 3, id: 7 })),
      getRequestTenantDataSource: jest.fn(() => ds),
    }));
    const middleware = require('../../src/common/middleware/update.middleware').default('cars');
    const next = jest.fn();
    await middleware({ method: 'PUT', body: { id: 1 } }, createResponse(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('passes through when no records found for id (!obj branch)', async () => {
    const repo = { findBy: jest.fn().mockResolvedValue([]) };
    const ds = {
      entityMetadatas: [{ name: 'CarEntity', target: 'CarEntity' }],
      getRepository: jest.fn(() => repo),
    };
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => ({ roles: 2, db_name: 3, id: 7 })),
      getRequestTenantDataSource: jest.fn(() => ds),
    }));
    const middleware = require('../../src/common/middleware/update.middleware').default('cars');
    const next = jest.fn();
    await middleware({ method: 'PUT', body: { id: 999 } }, createResponse(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('allows role-2 user for cars table when existing price is null', async () => {
    const repo = { findBy: jest.fn().mockResolvedValue([{ id: 1, version: 2, price: null }]) };
    const ds = {
      entityMetadatas: [{ name: 'CarEntity', target: 'CarEntity' }],
      getRepository: jest.fn(() => repo),
    };
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => ({ roles: 2, db_name: 3, id: 7 })),
      getRequestTenantDataSource: jest.fn(() => ds),
    }));
    const middleware = require('../../src/common/middleware/update.middleware').default('cars');
    const next = jest.fn();
    await middleware({ method: 'PUT', body: { id: 1, price: 999 } }, createResponse(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('allows role-2 user when version === 1 (hasRole = true branch)', async () => {
    const repo = {
      findBy: jest.fn().mockResolvedValue([{ id: 1, version: 1, price: 500 }]),
    };
    const ds = {
      entityMetadatas: [{ name: 'CarEntity', target: 'CarEntity' }],
      getRepository: jest.fn(() => repo),
    };
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => ({ roles: 2, db_name: 3, id: 7 })),
      getRequestTenantDataSource: jest.fn(() => ds),
    }));
    const middleware = require('../../src/common/middleware/update.middleware').default('cars');
    const next = jest.fn();
    await middleware({ method: 'PUT', body: { id: 1, price: 999 } }, createResponse(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('allows role-2 user for car_costs table when cost matches', async () => {
    const repo = {
      findBy: jest.fn().mockResolvedValue([{ id: 2, version: 2, cost: 300 }]),
    };
    const ds = {
      entityMetadatas: [{ name: 'CarCostEntity', target: 'CarCostEntity' }],
      getRepository: jest.fn(() => repo),
    };
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => ({ roles: 2, db_name: 3, id: 7 })),
      getRequestTenantDataSource: jest.fn(() => ds),
    }));
    const middleware = require('../../src/common/middleware/update.middleware').default('car_costs');
    const next = jest.fn();
    await middleware({ method: 'PUT', body: { id: 2, cost: 300 } }, createResponse(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('allows role-2 user for details table when price matches', async () => {
    const repo = {
      findBy: jest.fn().mockResolvedValue([{ id: 3, version: 2, price: 100 }]),
    };
    const ds = {
      entityMetadatas: [{ name: 'DetailEntity', target: 'DetailEntity' }],
      getRepository: jest.fn(() => repo),
    };
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => ({ roles: 2, db_name: 3, id: 7 })),
      getRequestTenantDataSource: jest.fn(() => ds),
    }));
    const middleware = require('../../src/common/middleware/update.middleware').default('details');
    const next = jest.fn();
    await middleware({ method: 'PUT', body: { id: 3, price: 100 } }, createResponse(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('returns 403 when attachRequestContext throws (catch branch)', async () => {
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => { throw new Error('no token'); }),
      getRequestTenantDataSource: jest.fn(),
    }));
    const middleware = require('../../src/common/middleware/update.middleware').default('cars');
    const res = createResponse();
    const next = jest.fn();
    await middleware({ method: 'PUT', body: { id: 1 } }, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
  });
});



