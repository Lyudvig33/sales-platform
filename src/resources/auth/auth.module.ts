import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { CoreModule } from '@core/modules';
import { UsersModule } from '@resources/users';
import { GoogleStrategy, FacebookStrategy } from '@core/strategies';

@Module({
  imports: [CoreModule, UsersModule, PassportModule],
  controllers: [AuthController],
  providers: [AuthService, GoogleStrategy, FacebookStrategy],
  exports: [AuthService],
})
export class AuthModule {}
