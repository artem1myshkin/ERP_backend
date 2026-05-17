import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { UserEntity } from './entities/User.entity';
import { STOEntity } from './entities/STO.entity';
import { CarEntity } from './entities/Car.entity';
import { DetailEntity } from './entities/Detail.entity';
import { EmployeeEntity } from './entities/Employee.entity';
import { SalaryEntity } from './entities/Salary.entity';
import { SalaryCarEntity } from './entities/SalaryCar.entity';
import { CostEntity } from './entities/Cost.entity';
import { CarCostEntity } from './entities/CarCost.entity';
import { ReceivedEntity } from './entities/Received.entity';
import { ScheduleEntity } from './entities/Schedule.entity';
import { WorkDetailEntity } from './entities/WorkDetail.entity';
import { ImageEntity } from './entities/Image.entity';
import { CashTransactionEntity } from './entities/CashTransaction.entity';
import { KpiEntity } from './entities/Kpi.entity';
import { logInfo } from '../common/logging/app-logger';

export const mainDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS,
  database: process.env.DB_NAME || 'maindb',
  entities: [
    UserEntity, STOEntity,
    CarEntity, DetailEntity, EmployeeEntity, SalaryEntity, SalaryCarEntity,
    CostEntity, CarCostEntity, ReceivedEntity, ScheduleEntity, WorkDetailEntity,
    ImageEntity, CashTransactionEntity, KpiEntity,
  ],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  migrationsRun: true,
  synchronize: false,
});

export async function initMainDataSource(): Promise<void> {
  if (!mainDataSource.isInitialized) {
    await mainDataSource.initialize();
    logInfo('MainDataSource', 'Подключено к базе данных: mainDb');
  }
}

export function getTenantDS(_sto_id: number): DataSource {
  if (!mainDataSource.isInitialized) {
    throw new Error('DataSource is not initialized');
  }
  return mainDataSource;
}

export function getTenantDSCached(_sto_id: number): DataSource | undefined {
  return mainDataSource.isInitialized ? mainDataSource : undefined;
}

export async function provisionTenantDB(sto_id: number): Promise<void> {
  const repo = mainDataSource.getRepository(KpiEntity);
  for (let id = 1; id <= 5; id++) {
    await repo.save({ id, sto_id, kpi: 100 });
  }
  logInfo('TenantDataSource', `KPI инициализированы для sto_id=${sto_id}`);
}

