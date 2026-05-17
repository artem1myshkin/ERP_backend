import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { SummaryController } from './summary.controller';
import roleMiddleware from '../../common/middleware/role.middleware';
import updateMiddleware from '../../common/middleware/update.middleware';

/* istanbul ignore next */
@Module({
  controllers: [SummaryController],
})
export class SummaryModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getJoinedSalary', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getTotal', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getJoinedCosts', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getCashByDate', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getList', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getDebt', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getTotalCash', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getValue', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getDetails', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getSchedule', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getTotalSchedule', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getStats', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getStatsTable', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getSchedulePagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getDetailsPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getCostCategory', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getCashPagination', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getFirstScheduleDate', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getSalaryByCarId', method: RequestMethod.GET });
    consumer.apply(roleMiddleware([0])).forRoutes({ path: 'summary/getCashTransactions', method: RequestMethod.GET });
  }
}

/* istanbul ignore next */
export default SummaryModule;



