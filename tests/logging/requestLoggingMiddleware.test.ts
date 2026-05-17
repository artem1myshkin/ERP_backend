export {};

describe('requestLoggingMiddleware', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('reuses existing request id and logs start plus completion', () => {
    const logInfo = jest.fn();
    const buildRequestLogMeta = jest.fn((req) => ({ requestId: req.requestId, path: req.url }));

    jest.doMock('../../src/common/logging/app-logger', () => ({
      buildRequestLogMeta,
      logInfo,
    }));

    let requestLoggingMiddleware: any;
    jest.isolateModules(() => {
      requestLoggingMiddleware = require('../../src/common/logging/request-logging.middleware').requestLoggingMiddleware;
    });

    const listeners: Record<string, () => void> = {};
    const req = { requestId: 'req-1', headers: {}, method: 'GET', url: '/cars' };
    const res = {
      statusCode: 204,
      setHeader: jest.fn(),
      once: jest.fn((event: string, handler: () => void) => {
        listeners[event] = handler;
      }),
    };
    const next = jest.fn();

    requestLoggingMiddleware(req as any, res as any, next);
    listeners.finish();

    expect(res.setHeader).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
    expect(logInfo).toHaveBeenNthCalledWith(1, 'HTTP', 'Incoming request', { requestId: 'req-1', path: '/cars' });
    expect(logInfo).toHaveBeenNthCalledWith(2, 'HTTP', 'Request completed', expect.objectContaining({
      requestId: 'req-1',
      path: '/cars',
      statusCode: 204,
    }));
  });

  test('uses request id from header when it is provided', () => {
    const logInfo = jest.fn();
    const buildRequestLogMeta = jest.fn((req) => ({ requestId: req.requestId }));

    jest.doMock('../../src/common/logging/app-logger', () => ({
      buildRequestLogMeta,
      logInfo,
    }));

    let requestLoggingMiddleware: any;
    jest.isolateModules(() => {
      requestLoggingMiddleware = require('../../src/common/logging/request-logging.middleware').requestLoggingMiddleware;
    });

    const listeners: Record<string, () => void> = {};
    const req: any = { headers: { 'x-request-id': 'header-id' }, method: 'POST', url: '/login' };
    const res = {
      statusCode: 200,
      setHeader: jest.fn(),
      once: jest.fn((event: string, handler: () => void) => {
        listeners[event] = handler;
      }),
    };

    requestLoggingMiddleware(req as any, res as any, jest.fn());
    listeners.finish();

    expect(req.requestId).toBe('header-id');
    expect(res.setHeader).toHaveBeenCalledWith('x-request-id', 'header-id');
  });

  test('generates request id when none exists', () => {
    const logInfo = jest.fn();
    const buildRequestLogMeta = jest.fn((req) => ({ requestId: req.requestId }));
    const randomUUID = jest.fn(() => 'generated-id');

    jest.doMock('../../src/common/logging/app-logger', () => ({
      buildRequestLogMeta,
      logInfo,
    }));
    jest.doMock('crypto', () => ({
      randomUUID,
    }));

    let requestLoggingMiddleware: any;
    jest.isolateModules(() => {
      requestLoggingMiddleware = require('../../src/common/logging/request-logging.middleware').requestLoggingMiddleware;
    });

    const req: any = { headers: {}, method: 'GET', url: '/users' };
    const res = {
      statusCode: 200,
      setHeader: jest.fn(),
      once: jest.fn(),
    };

    requestLoggingMiddleware(req as any, res as any, jest.fn());

    expect(randomUUID).toHaveBeenCalledTimes(1);
    expect(req.requestId).toBe('generated-id');
    expect(res.setHeader).toHaveBeenCalledWith('x-request-id', 'generated-id');
  });
});

