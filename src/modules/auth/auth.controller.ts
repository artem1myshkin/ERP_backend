import { All, Controller, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import service from './auth.service';
/* istanbul ignore next */
@Controller()
export class AuthController {
  @All('login')
  async login(@Req() req: Request, @Res() res: Response) {
    return service.login(req, res);
  }
  @All('verify')
  async verify(@Req() req: Request, @Res() res: Response) {
    return service.verify(req, res);
  }
}



