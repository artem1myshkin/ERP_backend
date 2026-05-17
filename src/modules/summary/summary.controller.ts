import { Controller, Delete, Get, Post, Put, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import service from './summary.service';

/* istanbul ignore next */
@Controller('summary')
export class SummaryController {
  @Get('getJoinedSalary')
  async get_getJoinedSalary(@Req() req: Request, @Res() res: Response) {
    return service.getJoinedSalary(req, res);
  }

  @Get('getTotal')
  async get_getTotal(@Req() req: Request, @Res() res: Response) {
    return service.getTotal(req, res);
  }

  @Get('getJoinedCosts')
  async get_getJoinedCosts(@Req() req: Request, @Res() res: Response) {
    return service.getJoinedCosts(req, res);
  }

  @Get('getCashByDate')
  async get_getCashByDate(@Req() req: Request, @Res() res: Response) {
    return service.getCashByDate(req, res);
  }

  @Get('getList')
  async get_getList(@Req() req: Request, @Res() res: Response) {
    return service.getList(req, res);
  }

  @Get('getDebt')
  async get_getDebt(@Req() req: Request, @Res() res: Response) {
    return service.getCash(req, res);
  }

  @Get('getTotalCash')
  async get_getTotalCash(@Req() req: Request, @Res() res: Response) {
    return service.getTotalCash(req, res);
  }

  @Get('getValue')
  async get_getValue(@Req() req: Request, @Res() res: Response) {
    return service.getValue(req, res);
  }

  @Get('getDetails')
  async get_getDetails(@Req() req: Request, @Res() res: Response) {
    return service.getDetails(req, res);
  }

  @Get('getSchedule')
  async get_getSchedule(@Req() req: Request, @Res() res: Response) {
    return service.getScedule(req, res);
  }

  @Get('getTotalSchedule')
  async get_getTotalSchedule(@Req() req: Request, @Res() res: Response) {
    return service.getTotalSchedule(req, res);
  }

  @Get('getStats')
  async get_getStats(@Req() req: Request, @Res() res: Response) {
    return service.getStats(req, res);
  }

  @Get('getStatsTable')
  async get_getStatsTable(@Req() req: Request, @Res() res: Response) {
    return service.getStatsTable(req, res);
  }

  @Get('getSchedulePagination')
  async get_getSchedulePagination(@Req() req: Request, @Res() res: Response) {
    return service.getScedulePagination(req, res);
  }

  @Get('getDetailsPagination')
  async get_getDetailsPagination(@Req() req: Request, @Res() res: Response) {
    return service.getDetailsPagination(req, res);
  }

  @Get('getCostCategory')
  async get_getCostCategory(@Req() req: Request, @Res() res: Response) {
    return service.getCostCategory(req, res);
  }

  @Get('getCashPagination')
  async get_getCashPagination(@Req() req: Request, @Res() res: Response) {
    return service.getCashPagination(req, res);
  }

  @Get('getFirstScheduleDate')
  async get_getFirstScheduleDate(@Req() req: Request, @Res() res: Response) {
    return service.getFirstScheduleDate(req, res);
  }

  @Get('getSalaryByCarId')
  async get_getSalaryByCarId(@Req() req: Request, @Res() res: Response) {
    return service.getSalaryByCarId(req, res);
  }

  @Get('getCashTransactions')
  async get_getCashTransactions(@Req() req: Request, @Res() res: Response) {
    return service.getCashTransactions(req, res);
  }
}



