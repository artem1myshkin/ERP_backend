import { Controller, Delete, Get, Post, Put, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import service from './order.service';

/* istanbul ignore next */
@Controller('order')
export class OrderController {
  @Post('act')
  async post_act(@Req() req: Request, @Res() res: Response) {
    return service.act(req, res);
  }

  @Post('list')
  async post_list(@Req() req: Request, @Res() res: Response) {
    return service.list(req, res);
  }

  @Post('order_outfit')
  async post_order_outfit(@Req() req: Request, @Res() res: Response) {
    return service.order_outfit(req, res);
  }
}



