import { Controller, Post, Body, Headers, Get, Query, UnauthorizedException } from '@nestjs/common';
import { MachineService } from './machine.service';
@Controller('machines')
export class MachineController {
  constructor(private readonly machineService: MachineService) {}
  @Post()
  async create(@Body() body: any, @Headers('authorization') authorization: string, @Headers('idempotency-key') idempotencyKey: string) {
    if (!authorization) throw new UnauthorizedException('No token');
    const token = authorization.replace(/^Bearer\s+/i, '');
    const validation = await this.machineService.validateTokenWithAuthService(token);
    if (!validation || !validation.valid) throw new UnauthorizedException('Invalid token');
    const userId = validation.payload?.sub;
    return this.machineService.create(userId, body, idempotencyKey);
  }
  @Get()
  async list(@Headers('authorization') authorization: string, @Query('page') page = '1', @Query('limit') limit = '10') {
    if (!authorization) throw new UnauthorizedException('No token');
    const token = authorization.replace(/^Bearer\s+/i, '');
    const validation = await this.machineService.validateTokenWithAuthService(token);
    if (!validation || !validation.valid) throw new UnauthorizedException('Invalid token');
    const userId = validation.payload?.sub;
    return this.machineService.findForOwner(userId, Number(page), Number(limit));
  }
}
