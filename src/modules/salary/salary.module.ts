import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { SalaryController } from './salary.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [SalaryController],
})
export class SalaryModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salary/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salary/getMaxId', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salary/getAllPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salary/getAllVersion', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salary/getByID', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salary/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salary/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salary/delete', method: RequestMethod.DELETE });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salary/totalEarned', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salary/totalEmployeeEarned', method: RequestMethod.GET });
  }
}

/* istanbul ignore next */
export default SalaryModule;



