import { Global, Module } from '@nestjs/common';
import { GqlAuthGuard } from './guards/gql-auth.guard';
import { MfaGuard } from './guards/mfa.guard';

@Global()
@Module({
  providers: [GqlAuthGuard, MfaGuard],
  exports: [GqlAuthGuard, MfaGuard],
})
export class CommonModule {}