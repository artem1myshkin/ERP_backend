import { Controller, Delete, Get, Post, Put, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import service from './work-details.service';

/* istanbul ignore next */
@Controller('workDetails')
export class WorkDetailsController {
  @Get('getAll')
  async get_getAll(@Req() req: Request, @Res() res: Response) {
    return service.getAll(req, res);
  }

  @Get('getByCar')
  async get_getByCar(@Req() req: Request, @Res() res: Response) {
    return service.getByCar(req, res);
  }

  @Post('create')
  async post_create(@Req() req: Request, @Res() res: Response) {
    return service.create(req, res);
  }

  @Put('update')
  async put_update(@Req() req: Request, @Res() res: Response) {
    return service.update(req, res);
  }
}



