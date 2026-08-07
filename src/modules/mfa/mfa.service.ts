import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Otp, OtpDocument } from './schemas/otp.schema';
import { UsersService } from '../users/users.service';
import { BackupCodesResponse } from './entities/mfa.entity';
import { MailService } from './mail/mail.service';
import { HashUtil } from '../../shared/utils/hash.util';

@Injectable()
export class MfaService {
  constructor(
    @InjectModel(Otp.name) private otpModel: Model<OtpDocument>,
    private usersService: UsersService,
    private mailService: MailService,
    private configService: ConfigService,
  ) {}

  async generateAndSendOtp(userId: string, type: string): Promise<void> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new BadRequestException('User not found');

    const plainCode = HashUtil.generateRandomCode(6);
    const hashedCode = await HashUtil.hashOtp(plainCode);

    const expiresAt = new Date();
    expiresAt.setMinutes(
      expiresAt.getMinutes() + this.configService.get('otp.expiresInMinutes'),
    );

    await this.otpModel.create({
      userId,
      code: hashedCode,
      type,
      expiresAt,
    });

    await this.mailService.sendOtpEmail(user.email, plainCode, type);
  }

  async verifyOtp(userId: string, code: string, type: string): Promise<boolean> {
    const otp = await this.otpModel
      .findOne({
        userId,
        type,
        usedAt: null,
        expiresAt: { $gt: new Date() },
      })
      .sort({ createdAt: -1 });

    if (!otp) throw new BadRequestException('Invalid or expired OTP');

    const isCodeValid = await HashUtil.compareOtp(code, otp.code);
    if (!isCodeValid) throw new BadRequestException('Invalid OTP code');

    await this.otpModel.updateOne({ _id: otp._id }, { usedAt: new Date() });

    if (type === 'EMAIL_VERIFICATION') {
      await this.usersService.markEmailVerified(userId);
    }

    return true;
  }

  async generateBackupCodes(userId: string): Promise<BackupCodesResponse> {
    const count = this.configService.get('backupCodesCount');
    const plainCodes: string[] = [];
    const hashedCodes: string[] = [];

    for (let i = 0; i < count; i++) {
      const plainCode = HashUtil.generateBackupCode();
      const hashedCode = await HashUtil.hashOtp(plainCode);
      plainCodes.push(plainCode);
      hashedCodes.push(hashedCode);
    }

    await this.usersService.setBackupCodes(userId, hashedCodes);

    return { codes: plainCodes };
  }

  async verifyBackupCode(userId: string, code: string): Promise<boolean> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new BadRequestException('User not found');

    for (let i = 0; i < user.backupCodes.length; i++) {
      const backupCode = user.backupCodes[i];
      if (backupCode.usedAt) continue; // Skip used codes

      const isCodeValid = await HashUtil.compareOtp(code, backupCode.code);
      if (isCodeValid) {
        await this.usersService.markBackupCodeUsed(userId, i);
        return true;
      }
    }

    return false;
  }
}