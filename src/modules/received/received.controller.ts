import { Controller, Delete, Get, Post, Put, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import service from './received.service';

/* istanbul ignore next */
@Controller('received')
export class ReceivedController {
  @Get('getAll')
  async get_getAll(@Req() req: Request, @Res() res: Response) {
    return service.getAll(req, res);
  }

  @Get('getMaxId')
  async get_getMaxId(@Req() req: Request, @Res() res: Response) {
    return service.getMaxId(req, res);
  }

  @Get('getAllPagination')
  async get_getAllPagination(@Req() req: Request, @Res() res: Response) {
    return service.getAllPagination(req, res);
  }

  @Get('getAllVersion')
  async get_getAllVersion(@Req() req: Request, @Res() res: Response) {
    return service.getAllVersion(req, res);
  }

  @Get('getByID')
  async get_getByID(@Req() req: Request, @Res() res: Response) {
    return service.getById(req, res);
  }

  @Post('create')
  async post_create(@Req() req: Request, @Res() res: Response) {
    return service.create(req, res);
  }

  @Put('update')
  async put_update(@Req() req: Request, @Res() res: Response) {
    return service.update(req, res);
  }

  @Delete('delete')
  async delete_delete(@Req() req: Request, @Res() res: Response) {
    return service.delete(req, res);
  }

  @Get('totalEmployeeReceived')
  async get_totalEmployeeReceived(@Req() req: Request, @Res() res: Response) {
    return service.totalEmployeeReceived(req, res);
  }

  @Get('totalReceived')
  async get_totalReceived(@Req() req: Request, @Res() res: Response) {
    return service.totalReceived(req, res);
  }

  @Get('getByDate')
  async get_getByDate(@Req() req: Request, @Res() res: Response) {
    return service.getByDate(req, res);
  }

  @Get('getSumByDate')
  async get_getSumByDate(@Req() req: Request, @Res() res: Response) {
    return service.getSumByDate(req, res);
  }
}



