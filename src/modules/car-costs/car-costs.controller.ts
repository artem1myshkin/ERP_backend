import { Controller, Delete, Get, Post, Put, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import service from './car-costs.service';

/* istanbul ignore next */
@Controller('carCosts')
export class CarCostsController {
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

  @Get('getTotalCost')
  async get_getTotalCost(@Req() req: Request, @Res() res: Response) {
    return service.getTotalCost(req, res);
  }

  @Get('getTotalCostAlt')
  async get_getTotalCostAlt(@Req() req: Request, @Res() res: Response) {
    return service.getTotalCostAlt(req, res);
  }

  @Get('paintCost')
  async get_paintCost(@Req() req: Request, @Res() res: Response) {
    return service.paintCost(req, res);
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



