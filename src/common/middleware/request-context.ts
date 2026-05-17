import jwt from 'jsonwebtoken';
import { Request } from 'express';
import { DataSource } from 'typeorm';
import { getTenantDS } from '../../database/main-data-source';
import { AuthContext, JwtPayload } from '../types';

type RequestWithContext = Request & {
  auth?: AuthContext;
  tenantDataSource?: DataSource;
};

function extractToken(req: Request): string {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    throw new Error('Unauthorized');
  }
  return token;
}

function decodeAuth(token: string): AuthContext {
  const payload = jwt.verify(token, process.env.secret as string) as JwtPayload;
  return { ...payload, token };
}

export function attachRequestContext(req: Request): AuthContext {
  const contextReq = req as RequestWithContext;

  if (contextReq.auth) {
    if (contextReq.auth.db_name && !contextReq.tenantDataSource) {
      contextReq.tenantDataSource = getTenantDS(contextReq.auth.db_name);
    }
    return contextReq.auth;
  }

  const token = extractToken(req);
  const auth = decodeAuth(token);
  contextReq.auth = auth;
  if (auth.db_name) {
    contextReq.tenantDataSource = getTenantDS(auth.db_name);
  }
  return auth;
}

export function getRequestAuth(req: Request): AuthContext {
  return attachRequestContext(req);
}

export function getRequestTenantDataSource(req: Request): DataSource {
  const auth = attachRequestContext(req);
  const contextReq = req as RequestWithContext;
  if (!auth.db_name || !contextReq.tenantDataSource) {
    throw new Error('Tenant DataSource is unavailable for current request');
  }
  return contextReq.tenantDataSource;
}

export function getRequestUserId(req: Request): number {
  return getRequestAuth(req).id;
}

export function getRequestRole(req: Request): number {
  return getRequestAuth(req).roles;
}

export function getRequestStoId(req: Request): number {
  return getRequestAuth(req).db_name;
}

