export {};

describe('appLogger', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('sanitizes payloads, formats request metadata and writes logs to stdout and stderr', () => {
    let logging: any;
    jest.isolateModules(() => {
      logging = require('../../src/common/logging/app-logger');
    });

    const stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true as any);
    const stderrSpy = jest.spyOn(process.stderr, 'write').mockImplementation(() => true as any);
    const longText = 'x'.repeat(1005);
    const date = new Date('2024-01-01T00:00:00.000Z');
    const error = new Error('boom');

    const sanitized = logging.sanitizeForLogs({
      password: 'secret',
      nested: { token: 'token-value', ok: true },
      list: [1, date],
      longText,
      buffer: Buffer.from('a'),
      error,
      custom: Symbol('x'),
    });

    expect(sanitized.password).toBe('[REDACTED]');
    expect(sanitized.nested.token).toBe('[REDACTED]');
    expect(sanitized.list[1]).toBe('2024-01-01T00:00:00.000Z');
    expect(sanitized.buffer).toBe('[Buffer:1]');
    expect(sanitized.error.message).toBe('boom');
    expect(String(sanitized.longText)).toContain('[truncated]');
    expect(typeof sanitized.custom).toBe('string');
    expect(logging.sanitizeForLogs({ a: { b: { c: { d: { e: 1 } } } } }, 4)).toBe('[MaxDepth]');
    expect(logging.sanitizeForLogs(null)).toBeNull();
    expect(logging.sanitizeForLogs(10)).toBe(10);
    expect(logging.serializeError('plain')).toBe('plain');

    const req = {
      requestId: 'req-1',
      method: 'POST',
      originalUrl: '/api/test',
      url: '/fallback',
      ip: '127.0.0.1',
      auth: { id: 5, db_name: 8 },
      params: { id: '10' },
      query: { token: '123' },
      body: { password: 'qwerty' },
    };

    expect(logging.buildRequestLogMeta(req)).toEqual({
      requestId: 'req-1',
      method: 'POST',
      path: '/api/test',
      ip: '127.0.0.1',
      userId: 5,
      stoId: 8,
      params: { id: '10' },
      query: { token: '[REDACTED]' },
      body: { password: '[REDACTED]' },
    });
    expect(logging.buildRequestLogMeta({ ...req, originalUrl: undefined })).toEqual(expect.objectContaining({ path: '/fallback' }));

    logging.logInfo('Test', 'info message', { authorization: 'Bearer abc' });
    logging.logWarn('Test', 'warn message');
    logging.logDebug('Test', 'debug message');
    logging.logError('Test', 'meta only', undefined, { pass: '123' });
    logging.logError('Test', 'plain object meta', new Error('boom-2'), { requestId: 'req-1' });
    logging.logError('Test', 'non plain meta', 'bad-value', 'meta');
    logging.logError('Test', 'error without meta', new Error('boom-3'));
    logging.appLogger.log('nest info', 'NestCtx');
    logging.appLogger.log('nest info default');
    logging.appLogger.warn('nest warn', 'NestCtx');
    logging.appLogger.warn('nest warn default');
    logging.appLogger.debug('nest debug', 'NestCtx');
    logging.appLogger.debug('nest debug default');
    logging.appLogger.verbose('nest verbose', 'NestCtx');
    logging.appLogger.verbose('nest verbose default');
    logging.appLogger.error('nest error', 'stack-text', 'NestCtx');
    logging.appLogger.error('nest error default');

    const stdoutOutput = stdoutSpy.mock.calls.map((call) => String(call[0])).join('\n');
    const stderrOutput = stderrSpy.mock.calls.map((call) => String(call[0])).join('\n');

    expect(stdoutOutput).toContain('[INFO] [Test] info message');
    expect(stdoutOutput).toContain('[WARN] [Test] warn message');
    expect(stdoutOutput).toContain('[DEBUG] [Test] debug message');
    expect(stdoutOutput).toContain('[INFO] [NestCtx] nest info');
    expect(stdoutOutput).toContain('[INFO] [Nest] nest info default');
    expect(stdoutOutput).toContain('[WARN] [Nest] nest warn default');
    expect(stdoutOutput).toContain('[DEBUG] [Nest] nest debug default');
    expect(stdoutOutput).toContain('[VERBOSE] [Nest] nest verbose default');
    expect(stdoutOutput).toContain('[REDACTED]');
    expect(stderrOutput).toContain('[ERROR] [Test] meta only');
    expect(stderrOutput).toContain('[ERROR] [NestCtx] nest error');
    expect(stderrOutput).toContain('[ERROR] [Nest] nest error default');
    expect(stderrOutput).toContain('stack-text');
    expect(stderrOutput).toContain('boom-2');
    expect(stderrOutput).toContain('boom-3');

    stdoutSpy.mockRestore();
    stderrSpy.mockRestore();
  });
});
