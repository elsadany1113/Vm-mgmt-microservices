import { Controller, Post, Body, Headers, Get, Query } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';
const authUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const machineUrl = process.env.MACHINE_SERVICE_URL || 'http://localhost:3002';
@Controller()
export class GatewayController {
  constructor(private jwtService: JwtService) {}
  @Post('auth/register')
  async register(@Body() body: any) {
    const res = await axios.post(`${authUrl}/auth/register`, body);
    return res.data;
  }
  @Post('auth/login')
  async login(@Body() body: any) {
    const res = await axios.post(`${authUrl}/auth/login`, body);
    return res.data;
  }
  @Post('machines')
  async createMachine(@Body() body: any, @Headers('authorization') authorization: string, @Headers('idempotency-key') idempotencyKey: string) {
    if (!authorization) return { status: 401, message: 'No token' };
    const token = authorization.replace(/^Bearer\s+/i, '');
    try {
      this.jwtService.verify(token);
    } catch (e) {
      return { status: 401, message: 'Invalid token' };
    }
    const res = await axios.post(`${machineUrl}/machines`, body, { headers: { Authorization: authorization, 'Idempotency-Key': idempotencyKey } });
    return res.data;
  }
  @Get('machines')
  async listMachines(@Headers('authorization') authorization: string, @Query('page') page = '1', @Query('limit') limit = '10') {
    if (!authorization) return { status: 401, message: 'No token' };
    const token = authorization.replace(/^Bearer\s+/i, '');
    try {
      this.jwtService.verify(token);
    } catch (e) {
      return { status: 401, message: 'Invalid token' };
    }
    const res = await axios.get(`${machineUrl}/machines?page=${page}&limit=${limit}`, { headers: { Authorization: authorization } });
    return res.data;
  }
}
