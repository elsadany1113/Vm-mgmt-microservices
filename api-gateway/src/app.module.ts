import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { GatewayController } from './gateway.controller';
import { JwtModule } from '@nestjs/jwt';
@Module({
  imports: [HttpModule, JwtModule.register({ secret: process.env.JWT_SECRET || 'verysecret_jwt_key' })],
  controllers: [GatewayController],
})
export class AppModule {}
