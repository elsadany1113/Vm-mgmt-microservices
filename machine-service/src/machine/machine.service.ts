import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Machine } from './schemas/machine.schema';
import axios from 'axios';
@Injectable()
export class MachineService {
  constructor(@InjectModel(Machine.name) private machineModel: Model<Machine>) {}
  async validateTokenWithAuthService(token: string) {
    try {
      const authUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
      const res = await axios.post(`${authUrl}/auth/validate`, { token });
      return res.data;
    } catch (err) {
      return { valid: false };
    }
  }
  async create(ownerId: string, dto: any, idempotencyKey?: string) {
    if (idempotencyKey) {
      const existing = await this.machineModel.findOne({ idempotencyKey });
      if (existing) return existing;
    }
    if (!dto.hostname || !dto.password) throw new BadRequestException('hostname and password required');
    const machine = await this.machineModel.create({
      ownerId,
      hostname: dto.hostname,
      cpuCores: dto.cpuCores,
      memorySize: dto.memorySize,
      diskSize: dto.diskSize,
      os: dto.os,
      status: 'creating',
      idempotencyKey,
    });
    setTimeout(async () => {
      try {
        machine.status = 'running';
        await machine.save();
      } catch (e) {
        machine.status = 'failed';
        await machine.save();
      }
    }, 3000);
    return machine;
  }
  async findForOwner(ownerId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const items = await this.machineModel.find({ ownerId }).skip(skip).limit(limit).exec();
    const total = await this.machineModel.countDocuments({ ownerId });
    return { items, total, page, limit };
  }
}
