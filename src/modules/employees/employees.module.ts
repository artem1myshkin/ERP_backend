import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { EmployeesController } from './employees.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [EmployeesController],
})
export class EmployeesModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'employees/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'employees/getWorkers', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'employees/getMaxId', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'employees/getAllPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'employees/getByID', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'employees/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'employees/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'employees/delete', method: RequestMethod.DELETE });
  }
}

/* istanbul ignore next */
export default EmployeesModule;



