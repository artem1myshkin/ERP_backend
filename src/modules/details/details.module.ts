import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { DetailsController } from './details.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [DetailsController],
})
export class DetailsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/getMaxId', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/getAllPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/getByID', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/createCount', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/delete', method: RequestMethod.DELETE });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/getStatus', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/getTotalClientCost', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/getTotalCost', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/getByDate', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/getSumByDate', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'details/getByCarId', method: RequestMethod.GET });
  }
}

/* istanbul ignore next */
export default DetailsModule;



