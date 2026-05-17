import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { WorkDetailsController } from './work-details.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [WorkDetailsController],
})
export class WorkDetailsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'workDetails/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'workDetails/getByCar', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'workDetails/create', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'workDetails/update', method: RequestMethod.PUT });
  }
}

/* istanbul ignore next */
export default WorkDetailsModule;



