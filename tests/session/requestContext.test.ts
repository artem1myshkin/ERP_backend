export {};

describe('requestContext', () => {
  beforeEach(() => {
    jest.resetModules();
    process.env.secret = 'test-secret';
  });

  test('resolves user, sto and datasource from jwt payload', () => {
    const getTenantDS = jest.fn(() => ({ id: 'tenant-ds' }));
    const verify = jest.fn(() => ({ id: 9, roles: 1, db_name: 4 }));

    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS,
    }));
    jest.doMock('jsonwebtoken', () => ({
      verify,
    }));

    const { attachRequestContext, getRequestAuth, getRequestStoId, getRequestUserId, getRequestTenantDataSource, getRequestRole } = require('../../src/common/middleware/request-context');
    const req = { headers: { authorization: 'Bearer jwt-token' } };

    expect(attachRequestContext(req)).toEqual({ id: 9, roles: 1, db_name: 4, token: 'jwt-token' });
    expect(getRequestAuth(req)).toEqual({ id: 9, roles: 1, db_name: 4, token: 'jwt-token' });
    expect(getRequestUserId(req)).toBe(9);
    expect(getRequestStoId(req)).toBe(4);
    expect(getRequestRole(req)).toBe(1);
    expect(getRequestTenantDataSource(req)).toEqual({ id: 'tenant-ds' });
    expect(verify).toHaveBeenCalledTimes(1);
    expect(getTenantDS).toHaveBeenCalledWith(4);
  });

  test('throws Unauthorized when authorization header is missing', () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn() }));
    jest.doMock('jsonwebtoken', () => ({ verify: jest.fn() }));

    const { attachRequestContext } = require('../../src/common/middleware/request-context');
    expect(() => attachRequestContext({ headers: {} })).toThrow('Unauthorized');
  });

  test('reuses cached auth context on second call (skips jwt.verify)', () => {
    const getTenantDS = jest.fn(() => ({ id: 'ds' }));
    const verify = jest.fn(() => ({ id: 5, roles: 0, db_name: 2 }));
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS }));
    jest.doMock('jsonwebtoken', () => ({ verify }));

    const { attachRequestContext } = require('../../src/common/middleware/request-context');
    const req = { headers: { authorization: 'Bearer tok' } } as any;
    attachRequestContext(req);
    attachRequestContext(req);
    expect(verify).toHaveBeenCalledTimes(1);
  });

  test('getRequestTenantDataSource throws when no db_name on token', () => {
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS: jest.fn() }));
    jest.doMock('jsonwebtoken', () => ({
      verify: jest.fn(() => ({ id: 1, roles: 1 })),
    }));

    const { getRequestTenantDataSource } = require('../../src/common/middleware/request-context');
    const req = { headers: { authorization: 'Bearer tok' } };
    expect(() => getRequestTenantDataSource(req)).toThrow('Tenant DataSource is unavailable');
  });

  test('attachRequestContext sets tenantDataSource when auth is cached but ds is missing', () => {
    const getTenantDS = jest.fn(() => ({ id: 'ds2' }));
    jest.doMock('../../src/database/main-data-source', () => ({ getTenantDS }));
    jest.doMock('jsonwebtoken', () => ({ verify: jest.fn() }));

    const { attachRequestContext } = require('../../src/common/middleware/request-context');
    const req = { headers: {}, auth: { id: 3, roles: 1, db_name: 7, token: 't' } } as any;
    attachRequestContext(req);
    expect(getTenantDS).toHaveBeenCalledWith(7);
  });
});



