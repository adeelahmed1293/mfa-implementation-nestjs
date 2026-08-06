import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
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

    const text = `Your OTP code is ${code}. It expires in 5 minutes. Do not share this code with anyone.`;

    await this.transporter.sendMail({
      from: `"YourApp" <${this.configService.get('mail.user')}>`,
      to,
      subject,
      text,
      html: `<p>Your OTP code is <b>${code}</b>. It expires in 5 minutes.</p>`,
    });
  }
}
