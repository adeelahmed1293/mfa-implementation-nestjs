import { Module } from '@nestjs/common';
import { MfaResolver } from './mfa.resolver';
import { MfaService } from './mfa.service';

@Module({
  providers: [MfaResolver, MfaService]
})
export class MfaModule {}
