import { Controller, Delete, Get, Post, Put, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import service from './users.service';

/* istanbul ignore next */
@Controller('users')
export class UsersController {
  @Get('getAll')
  async get_getAll(@Req() req: Request, @Res() res: Response) {
    return service.getAll(req, res);
  }

  @Get('getBySTO')
  async get_getBySTO(@Req() req: Request, @Res() res: Response) {
    return service.getByClientId(req, res);
  }

  @Get('getById')
  async get_getById(@Req() req: Request, @Res() res: Response) {
    return service.getById(req, res);
  }

  @Get('getByLogin')
  async get_getByLogin(@Req() req: Request, @Res() res: Response) {
    return service.getByLogin(req, res);
  }

  @Get('getByName')
  async get_getByName(@Req() req: Request, @Res() res: Response) {
    return service.getByName(req, res);
  }

  @Get('getByRole')
  async get_getByRole(@Req() req: Request, @Res() res: Response) {
    return service.getByRole(req, res);
  }

  @Get('getSTO')
  async get_getSTO(@Req() req: Request, @Res() res: Response) {
    return service.getSTO(req, res);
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
}



