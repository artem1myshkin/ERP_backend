import { Controller, Delete, Get, Post, Put, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import service from './cars.service';

/* istanbul ignore next */
@Controller('cars')
export class CarsController {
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

  @Get('getMaxIdVersion')
  async get_getMaxIdVersion(@Req() req: Request, @Res() res: Response) {
    return service.getMaxIdVersion(req, res);
  }

  @Get('getAllVersionPagination')
  async get_getAllVersionPagination(@Req() req: Request, @Res() res: Response) {
    return service.getAllVersionPagination(req, res);
  }

  @Get('getById')
  async get_getById(@Req() req: Request, @Res() res: Response) {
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

  @Get('getByDates')
  async get_getByDates(@Req() req: Request, @Res() res: Response) {
    return service.getByDates(req, res);
  }

  @Get('getByDate')
  async get_getByDate(@Req() req: Request, @Res() res: Response) {
    return service.getByDate(req, res);
  }

  @Get('getUndefinedCars')
  async get_getUndefinedCars(@Req() req: Request, @Res() res: Response) {
    return service.getUndefinedCars(req, res);
  }

  @Get('getCarsIn')
  async get_getCarsIn(@Req() req: Request, @Res() res: Response) {
    return service.getCarsIn(req, res);
  }

  @Get('getCarsOnList')
  async get_getCarsOnList(@Req() req: Request, @Res() res: Response) {
    return service.getCarsOnList(req, res);
  }

  @Get('getCashCars')
  async get_getCashCars(@Req() req: Request, @Res() res: Response) {
    return service.getCashCars(req, res);
  }
}



