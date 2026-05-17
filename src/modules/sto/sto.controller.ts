import { Controller, Delete, Get, Post, Put, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import service from './sto.service';

/* istanbul ignore next */
@Controller('sto')
export class StoController {
  @Get('getAll')
  async get_getAll(@Req() req: Request, @Res() res: Response) {
    return service.getAll(req, res);
  }

  @Get('getById')
  async get_getById(@Req() req: Request, @Res() res: Response) {
    return service.getById(req, res);
  }

  @Get('getByDbName')
  async get_getByDbName(@Req() req: Request, @Res() res: Response) {
    return service.getByDbName(req, res);
  }

  @Get('getByName')
  async get_getByName(@Req() req: Request, @Res() res: Response) {
    return service.getByName(req, res);
  }

  @Put('update')
  async put_update(@Req() req: Request, @Res() res: Response) {
    return service.update(req, res);
  }

  @Post('create')
  async post_create(@Req() req: Request, @Res() res: Response) {
    return service.create(req, res);
  }
}



