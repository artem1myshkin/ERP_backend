import { Module } from '@nestjs/common';
import AuthModule from './modules/auth/auth.module';
import StoModule from './modules/sto/sto.module';
import UsersModule from './modules/users/users.module';
import CarCostsModule from './modules/car-costs/car-costs.module';
import CarsModule from './modules/cars/cars.module';
import CashTransactionsModule from './modules/cash-transactions/cash-transactions.module';
import CostsModule from './modules/costs/costs.module';
import DetailsModule from './modules/details/details.module';
import EmployeesModule from './modules/employees/employees.module';
import ImagesModule from './modules/images/images.module';
import KpiModule from './modules/kpi/kpi.module';
import OrderModule from './modules/order/order.module';
import ReceivedModule from './modules/received/received.module';
import SalaryCarsModule from './modules/salary-cars/salary-cars.module';
import SalaryModule from './modules/salary/salary.module';
import SummaryModule from './modules/summary/summary.module';
import WorkDetailsModule from './modules/work-details/work-details.module';
import WorkScheduleModule from './modules/work-schedule/work-schedule.module';
@Module({
  imports: [
    AuthModule,
    StoModule,
    UsersModule,
    CarCostsModule,
    CarsModule,
    CashTransactionsModule,
    CostsModule,
    DetailsModule,
    EmployeesModule,
    ImagesModule,
    KpiModule,
    OrderModule,
    ReceivedModule,
    SalaryCarsModule,
    SalaryModule,
    SummaryModule,
    WorkDetailsModule,
    WorkScheduleModule,
  ],
})
export class AppModule {}
export default AppModule;

