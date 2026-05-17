export {};

import { lastValueFrom, of, throwError } from 'rxjs';

describe('HttpLoggingInterceptor', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('passes through non-http contexts without logging', async () => {
    const logError = jest.fn();
    const buildRequestLogMeta = jest.fn();

    jest.doMock('../../src/common/logging/app-logger', () => ({
      buildRequestLogMeta,
      logError,
    }));

    let HttpLoggingInterceptor: any;
    jest.isolateModules(() => {
      HttpLoggingInterceptor = require('../../src/common/logging/http-logging.interceptor').HttpLoggingInterceptor;
    });

    const interceptor = new HttpLoggingInterceptor();
    const next = { handle: jest.fn(() => of('ok')) };
    const context = {
      getType: jest.fn(() => 'rpc'),
      switchToHttp: jest.fn(),
    };

    await expect(lastValueFrom(interceptor.intercept(context as any, next as any))).resolves.toBe('ok');
    expect(next.handle).toHaveBeenCalledTimes(1);
    expect(buildRequestLogMeta).not.toHaveBeenCalled();
    expect(logError).not.toHaveBeenCalled();
  });

  test('does not log when http request succeeds', async () => {
    const logError = jest.fn();
    const buildRequestLogMeta = jest.fn(() => ({ requestId: 'req-1' }));

    jest.doMock('../../src/common/logging/app-logger', () => ({
      buildRequestLogMeta,
      logError,
    }));

    let HttpLoggingInterceptor: any;
    jest.isolateModules(() => {
      HttpLoggingInterceptor = require('../../src/common/logging/http-logging.interceptor').HttpLoggingInterceptor;
    });

    const interceptor = new HttpLoggingInterceptor();
    const req = { requestId: 'req-1' };
    const context = {
      getType: jest.fn(() => 'http'),
      switchToHttp: jest.fn(() => ({ getRequest: () => req })),
    };

    await expect(lastValueFrom(interceptor.intercept(context as any, { handle: () => of('done') } as any))).resolves.toBe('done');
    expect(buildRequestLogMeta).not.toHaveBeenCalled();
    expect(logError).not.toHaveBeenCalled();
  });

  test('logs and rethrows unhandled http errors', async () => {
    const logError = jest.fn();
    const buildRequestLogMeta = jest.fn(() => ({ requestId: 'req-2' }));

    jest.doMock('../../src/common/logging/app-logger', () => ({
      buildRequestLogMeta,
      logError,
    }));

    let HttpLoggingInterceptor: any;
    jest.isolateModules(() => {
      HttpLoggingInterceptor = require('../../src/common/logging/http-logging.interceptor').HttpLoggingInterceptor;
    });

    const interceptor = new HttpLoggingInterceptor();
    const req = { requestId: 'req-2' };
    const error = new Error('boom');
    const context = {
      getType: jest.fn(() => 'http'),
      switchToHttp: jest.fn(() => ({ getRequest: () => req })),
    };

    await expect(lastValueFrom(interceptor.intercept(context as any, { handle: () => throwError(() => error) } as any))).rejects.toThrow('boom');
    expect(buildRequestLogMeta).toHaveBeenCalledWith(req);
    expect(logError).toHaveBeenCalledWith('HTTP', 'Unhandled request error', error, { requestId: 'req-2' });
  });
});
