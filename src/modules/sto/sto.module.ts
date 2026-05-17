import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { StoController } from './sto.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [StoController],
})
export class StoModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'sto/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'sto/getById', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'sto/getByDbName', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'sto/getByName', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'sto/update', method: RequestMethod.PUT });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'sto/create', method: RequestMethod.POST });
  }
}

/* istanbul ignore next */
export default StoModule;



