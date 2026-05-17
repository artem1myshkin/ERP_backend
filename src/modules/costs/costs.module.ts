import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CostsController } from './costs.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [CostsController],
})
export class CostsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'costs/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'costs/getMaxId', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'costs/getAllPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'costs/getByID', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'costs/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'costs/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'costs/delete', method: RequestMethod.DELETE });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'costs/getByDate', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'costs/getSumByDate', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'costs/getSumUpToDate', method: RequestMethod.GET });
  }
}

/* istanbul ignore next */
export default CostsModule;



