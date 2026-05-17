import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { UsersController } from './users.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [UsersController],
})
export class UsersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'users/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'users/getBySTO', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'users/getById', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'users/getByLogin', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'users/getByName', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'users/getByRole', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'users/getSTO', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'users/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'users/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'users/delete', method: RequestMethod.DELETE });
  }
}

/* istanbul ignore next */
export default UsersModule;



