import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
/* istanbul ignore next */
@Module({
  controllers: [AuthController],
})
export class AuthModule {}
/* istanbul ignore next */
export default AuthModule;



