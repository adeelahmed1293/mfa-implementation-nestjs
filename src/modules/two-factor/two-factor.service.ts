import { Injectable, BadRequestException } from '@nestjs/common';
import * as otplib from 'otplib';
import * as QRCode from 'qrcode';
import { UsersService } from '../users/users.service';
import { TwoFactorSetupResponse } from './entities/two-factor.entity';

@Injectable()
export class TwoFactorService {
  constructor(private usersService: UsersService) {}

  async generateSecret(userId: string): Promise<TwoFactorSetupResponse> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new BadRequestException('User not found');

    const secret = otplib.authenticator.generateSecret({
      name: `YourApp (${user.email})`,
      issuer: 'YourApp',
    });

    const otpauthUrl = otplib.authenticator.keyuri(
      user.email,
      'YourApp',
      secret,
    );

    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

    await this.usersService.setTwoFactorSecret(userId, secret);

    return {
      qrCodeDataUrl,
      secret,
    };
  }

  async verifySetupCode(userId: string, code: string): Promise<boolean> {
    const user = await this.usersService.findById(userId);
    if (!user || !user.twoFactorSecret) {
      throw new BadRequestException('Two-factor setup not initiated');
    }

    const isValid = otplib.authenticator.verify({
      token: code,
      secret: user.twoFactorSecret,
    });

    if (isValid) {
      await this.usersService.enableTwoFactor(userId);
      return true;
    }

    return false;
  }

  async verifyLoginCode(userId: string, code: string): Promise<boolean> {
    const user = await this.usersService.findById(userId);
    if (!user || !user.twoFactorSecret) {
      throw new BadRequestException('Two-factor not enabled');
    }

    return otplib.authenticator.verify({
      token: code,
      secret: user.twoFactorSecret,
    });
  }

  async disableTwoFactor(userId: string, code: string): Promise<boolean> {
    const user = await this.usersService.findById(userId);
    if (!user || !user.twoFactorSecret) {
      throw new BadRequestException('Two-factor not enabled');
    }

    const isValid = otplib.authenticator.verify({
      token: code,
      secret: user.twoFactorSecret,
    });

    if (!isValid) {
      throw new BadRequestException('Invalid verification code');
    }

    await this.usersService.disableTwoFactor(userId);
    return true;
  }
}