import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { KpiController } from './kpi.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [KpiController],
})
export class KpiModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'kpi/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0, 1, 2])).forRoutes({ path: 'kpi/update', method: RequestMethod.PUT });
  }
}

/* istanbul ignore next */
export default KpiModule;



