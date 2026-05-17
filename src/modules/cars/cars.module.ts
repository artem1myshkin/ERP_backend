import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CarsController } from './cars.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [CarsController],
})
export class CarsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getMaxId', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getAllPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getAllVersion', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getMaxIdVersion', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getAllVersionPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getById', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0, 1, 2]), updateMiddleware('cars')).forRoutes({ path: 'cars/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'cars/delete', method: RequestMethod.DELETE });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getByDates', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getByDate', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getUndefinedCars', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getCarsIn', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getCarsOnList', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'cars/getCashCars', method: RequestMethod.GET });
  }
}

/* istanbul ignore next */
export default CarsModule;



