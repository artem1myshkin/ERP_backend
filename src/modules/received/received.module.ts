import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ReceivedController } from './received.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [ReceivedController],
})
export class ReceivedModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/getMaxId', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/getAllPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/getAllVersion', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/getByID', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/delete', method: RequestMethod.DELETE });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/totalEmployeeReceived', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/totalReceived', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/getByDate', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'received/getSumByDate', method: RequestMethod.GET });
  }
}

/* istanbul ignore next */
export default ReceivedModule;



