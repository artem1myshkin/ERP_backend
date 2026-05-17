import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CashTransactionsController } from './cash-transactions.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [CashTransactionsController],
})
export class CashTransactionsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'cashTransactions/getAll', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'cashTransactions/create', method: RequestMethod.POST });
  }
}

/* istanbul ignore next */
export default CashTransactionsModule;



