import { Controller, Delete, Get, Post, Put, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import service from './salary-cars.service';

/* istanbul ignore next */
@Controller('salaryCars')
export class SalaryCarsController {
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

  @Get('getAALL')
  async get_getAALL(@Req() req: Request, @Res() res: Response) {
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

  @Get('materials')
  async get_materials(@Req() req: Request, @Res() res: Response) {
    return service.materials(req, res);
  }

  @Get('getTotalSalary')
  async get_getTotalSalary(@Req() req: Request, @Res() res: Response) {
    return service.getTotalSalary(req, res);
  }

  @Get('getByCarId')
  async get_getByCarId(@Req() req: Request, @Res() res: Response) {
    return service.getByCarId(req, res);
  }

  @Get('totalEmployeeEarned')
  async get_totalEmployeeEarned(@Req() req: Request, @Res() res: Response) {
    return service.totalEmployeeEarned(req, res);
  }

  @Get('totalEarned')
  async get_totalEarned(@Req() req: Request, @Res() res: Response) {
    return service.totalEarned(req, res);
  }
}



