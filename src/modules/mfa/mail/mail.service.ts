import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('mail.host'),
      port: this.configService.get('mail.port'),
      auth: {
        user: this.configService.get('mail.user'),
        pass: this.configService.get('mail.password'),
      },
    });
  }

  async sendOtpEmail(
    to: string,
    code: string,
    purpose: string,
  ): Promise<void> {
    const subject =
      purpose === 'EMAIL_VERIFICATION'
        ? 'Email Verification Code'
        : 'Login Verification Code';

    const text = `Your verification code is: ${code}

This code expires in 5 minutes. Do not share this code with anyone.`;

    await this.transporter.sendMail({
      from: this.configService.get('mail.user'),
      to,
      subject,
      text,
    });
  }
}