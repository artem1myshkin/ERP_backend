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

describe('roleMiddleware', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('attaches request context and allows matching role', () => {
    const attachRequestContext = jest.fn(() => ({ roles: 1, db_name: 3, id: 7 }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext,
    }));

    const roleMiddleware = require('../../src/common/middleware/role.middleware').default;
    const req = { method: 'GET' };
    const res = createResponse();
    const next = jest.fn();

    roleMiddleware([1, 2])(req, res, next);

    expect(attachRequestContext).toHaveBeenCalledWith(req);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('returns 403 when role does not match', () => {
    const attachRequestContext = jest.fn(() => ({ roles: 2, db_name: 3, id: 7 }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext,
    }));

    const roleMiddleware = require('../../src/common/middleware/role.middleware').default;
    const res = createResponse();
    const next = jest.fn();

    roleMiddleware([0])({ method: 'GET' }, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalled();
  });

  test('passes through immediately on OPTIONS request', () => {
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(),
    }));
    const roleMiddleware = require('../../src/common/middleware/role.middleware').default;
    const next = jest.fn();
    roleMiddleware([0])({ method: 'OPTIONS' }, createResponse(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('returns 403 when attachRequestContext throws (catch branch)', () => {
    jest.doMock('../../src/common/middleware/request-context', () => ({
      attachRequestContext: jest.fn(() => { throw new Error('no token'); }),
    }));
    const roleMiddleware = require('../../src/common/middleware/role.middleware').default;
    const res = createResponse();
    const next = jest.fn();
    roleMiddleware([1])({ method: 'GET' }, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
  });
});



