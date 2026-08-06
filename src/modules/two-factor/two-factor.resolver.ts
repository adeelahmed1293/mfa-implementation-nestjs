import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { TwoFactorSetupResponse } from './entities/two-factor.entity';
import { AuthTokens } from '../auth/entities/auth.entity';
import { TwoFactorService } from './two-factor.service';
import { AuthService } from '../auth/auth.service';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { MfaGuard } from '../../common/guards/mfa.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User as UserDocument } from '../users/schemas/user.schema';

@Resolver()
export class TwoFactorResolver {
  constructor(
    private twoFactorService: TwoFactorService,
    private authService: AuthService,
  ) {}

  @Mutation(() => TwoFactorSetupResponse)
  @UseGuards(GqlAuthGuard)
  async generateTwoFactorSecret(
    @CurrentUser() user: UserDocument,
  ): Promise<TwoFactorSetupResponse> {
    return this.twoFactorService.generateSecret(user._id.toString());
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async verifyTwoFactorSetup(
    @CurrentUser() user: UserDocument,
    @Args('code') code: string,
  ): Promise<boolean> {
    return this.twoFactorService.verifySetupCode(user._id.toString(), code);
  }

  @Mutation(() => AuthTokens)
  @UseGuards(MfaGuard)
  async verifyTwoFactorLogin(
    @CurrentUser() userId: string,
    @Args('code') code: string,
  ): Promise<AuthTokens> {
    const isValid = await this.twoFactorService.verifyLoginCode(userId, code);
    if (!isValid) throw new BadRequestException('Invalid TOTP code');
    return this.authService.issueTokens(userId);
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async disableTwoFactor(
    @CurrentUser() user: UserDocument,
    @Args('code') code: string,
  ): Promise<boolean> {
    return this.twoFactorService.disableTwoFactor(user._id.toString(), code);
  }
}