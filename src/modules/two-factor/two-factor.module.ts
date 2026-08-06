import { Module } from '@nestjs/common';
import { TwoFactorResolver } from './two-factor.resolver';
import { TwoFactorService } from './two-factor.service';

@Module({
  providers: [TwoFactorResolver, TwoFactorService]
})
export class TwoFactorModule {}
