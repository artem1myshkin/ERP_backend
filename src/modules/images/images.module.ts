import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ImagesController } from './images.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [ImagesController],
})
export class ImagesModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'images/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'images/getById', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'images/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'images/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'images/delete', method: RequestMethod.DELETE });
  }
}

/* istanbul ignore next */
export default ImagesModule;



