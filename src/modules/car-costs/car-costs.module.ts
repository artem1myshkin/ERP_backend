import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CarCostsController } from './car-costs.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [CarCostsController],
})
export class CarCostsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/getMaxId', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/getAllPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/getByID', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/delete', method: RequestMethod.DELETE });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/getTotalCost', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/getTotalCostAlt', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/paintCost', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/getByDate', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'carCosts/getSumByDate', method: RequestMethod.GET });
  }
}

/* istanbul ignore next */
export default CarCostsModule;



