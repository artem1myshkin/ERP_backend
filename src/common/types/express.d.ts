import { DataSource } from 'typeorm';

declare module 'express-serve-static-core' {
  interface Request {
    auth?: {
      id: number;
      roles: number;
      db_name: number;
      token: string;
    };
    tenantDataSource?: DataSource;
    requestId?: string;
  }
}

export {};
