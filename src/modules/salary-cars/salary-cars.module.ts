import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { SalaryCarsController } from './salary-cars.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [SalaryCarsController],
})
export class SalaryCarsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/getMaxId', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/getAllPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/getAALL', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/getByID', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/delete', method: RequestMethod.DELETE });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/materials', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/getTotalSalary', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/getByCarId', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/totalEmployeeEarned', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'salaryCars/totalEarned', method: RequestMethod.GET });
  }
}

/* istanbul ignore next */
export default SalaryCarsModule;



