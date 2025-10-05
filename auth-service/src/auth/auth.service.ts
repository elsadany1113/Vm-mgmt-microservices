import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User } from './schemas/user.schema';
@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private userModel: Model<User>, private jwtService: JwtService) {}
  async register(email: string, password: string, name = '') {
    const existing = await this.userModel.findOne({ email });
    if (existing) throw new Error('Email already registered');
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.userModel.create({ email, passwordHash, name });
    const tokens = await this.createTokens(user._id.toString());
    user.refreshToken = await bcrypt.hash(tokens.refreshToken, 10);
    await user.save();
    return { user: { id: user._id, email: user.email, name: user.name }, tokens };
  }
  async login(email: string, password: string) {
    const user = await this.userModel.findOne({ email });
    if (!user) throw new UnauthorizedException();
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException();
    const tokens = await this.createTokens(user._id.toString());
    user.refreshToken = await bcrypt.hash(tokens.refreshToken, 10);
    await user.save();
    return { user: { id: user._id, email: user.email, name: user.name }, tokens };
  }
  async createTokens(userId: string) {
    const payload = { sub: userId };
    const accessToken = this.jwtService.sign(payload, { expiresIn: process.env.JWT_EXPIRES_IN || '15m' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' });
    return { accessToken, refreshToken };
  }
  async validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      return { valid: true, payload };
    } catch (e) {
      return { valid: false };
    }
  }
}
