import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { buildRequestLogMeta, logInfo } from './app-logger';

const REQUEST_ID_HEADER = 'x-request-id';

function ensureRequestId(req: Request, res: Response): string {
  if (req.requestId) {
    return req.requestId;
  }

  const headerValue = req.headers[REQUEST_ID_HEADER];
  const requestId = typeof headerValue === 'string' && headerValue
    ? headerValue
    : randomUUID();

  req.requestId = requestId;
  res.setHeader(REQUEST_ID_HEADER, requestId);
  return requestId;
}

export function requestLoggingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startedAt = Date.now();
  ensureRequestId(req, res);

  logInfo('HTTP', 'Incoming request', buildRequestLogMeta(req));

  res.once('finish', () => {
    logInfo('HTTP', 'Request completed', {
      ...buildRequestLogMeta(req),
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });

  next();
}
