import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Otp, OtpSchema } from './schemas/otp.schema';
import { MfaService } from './mfa.service';
import { MfaResolver } from './mfa.resolver';
import { MailService } from './mail/mail.service';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Otp.name, schema: OtpSchema }]),
    UsersModule,
    AuthModule,
  ],
  providers: [MfaService, MfaResolver, MailService],
  exports: [MfaService],
})
export class MfaModule {}