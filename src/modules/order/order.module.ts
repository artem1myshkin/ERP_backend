import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { OrderController } from './order.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [OrderController],
})
export class OrderModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'order/act', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'order/list', method: RequestMethod.POST });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'order/order_outfit', method: RequestMethod.POST });
  }
}

/* istanbul ignore next */
export default OrderModule;



