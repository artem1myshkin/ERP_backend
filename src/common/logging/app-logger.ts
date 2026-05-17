import { LoggerService } from '@nestjs/common';
import { Request } from 'express';

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'VERBOSE';

const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'authorization',
  'cookie',
  'secret',
  'pass',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function sanitizeEntry(key: string, value: unknown, depth = 0): unknown {
  if (SENSITIVE_KEYS.has(key.toLowerCase())) {
    return '[REDACTED]';
  }
  return sanitizeForLogs(value, depth + 1);
}

export function sanitizeForLogs(value: unknown, depth = 0): unknown {
  if (value == null || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    return value.length > 1000 ? `${value.slice(0, 1000)}...[truncated]` : value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (value instanceof Error) {
    return serializeError(value);
  }

  if (Buffer.isBuffer(value)) {
    return `[Buffer:${value.length}]`;
  }

  if (depth >= 4) {
    return '[MaxDepth]';
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForLogs(item, depth + 1));
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, sanitizeEntry(key, entry)]),
    );
  }

  return String(value);
}

export function serializeError(error: unknown): unknown {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }
  return sanitizeForLogs(error);
}

function formatLogMessage(message: string, meta?: unknown): string {
  if (meta === undefined) {
    return message;
  }
  return `${message} ${JSON.stringify(sanitizeForLogs(meta))}`;
}

function writeLine(level: LogLevel, context: string, message: string, meta?: unknown): void {
  const line = `[${new Date().toISOString()}] [${level}] [${context}] ${formatLogMessage(message, meta)}\n`;
  const stream = level === 'ERROR' ? process.stderr : process.stdout;
  stream.write(line);
}

class StructuredLogger implements LoggerService {
  log(message: any, context?: string): void {
    writeLine('INFO', context ?? 'Nest', String(message));
  }

  error(message: any, stack?: string, context?: string): void {
    const meta = stack ? { stack } : undefined;
    writeLine('ERROR', context ?? 'Nest', String(message), meta);
  }

  warn(message: any, context?: string): void {
    writeLine('WARN', context ?? 'Nest', String(message));
  }

  debug(message: any, context?: string): void {
    writeLine('DEBUG', context ?? 'Nest', String(message));
  }

  verbose(message: any, context?: string): void {
    writeLine('VERBOSE', context ?? 'Nest', String(message));
  }
}

export const appLogger = new StructuredLogger();

export function logInfo(context: string, message: string, meta?: unknown): void {
  writeLine('INFO', context, message, meta);
}

export function logWarn(context: string, message: string, meta?: unknown): void {
  writeLine('WARN', context, message, meta);
}

export function logDebug(context: string, message: string, meta?: unknown): void {
  writeLine('DEBUG', context, message, meta);
}

export function logError(context: string, message: string, error?: unknown, meta?: unknown): void {
  const payload = error === undefined
    ? meta
    : {
      ...(isPlainObject(meta) ? sanitizeForLogs(meta) as Record<string, unknown> : meta ? { meta: sanitizeForLogs(meta) } : {}),
      error: serializeError(error),
    };
  writeLine('ERROR', context, message, payload);
}

export function buildRequestLogMeta(req: Request): Record<string, unknown> {
  return {
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl || req.url,
    ip: req.ip,
    userId: req.auth?.id,
    stoId: req.auth?.db_name,
    params: sanitizeForLogs(req.params),
    query: sanitizeForLogs(req.query),
    body: sanitizeForLogs(req.body),
  };
}

