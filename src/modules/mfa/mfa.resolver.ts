import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { AuthTokens } from '../auth/entities/auth.entity';
import { BackupCodesResponse } from './entities/mfa.entity';
import { MfaService } from './mfa.service';
import { AuthService } from '../auth/auth.service';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { MfaGuard } from '../../common/guards/mfa.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User as UserDocument } from '../users/schemas/user.schema';

@Resolver()
export class MfaResolver {
  constructor(
    private mfaService: MfaService,
    private authService: AuthService,
  ) {}

  // --- During login flow (MfaGuard, temp token) ---

  @Mutation(() => Boolean)
  @UseGuards(MfaGuard)
  async sendLoginOtp(
    @CurrentUser() userId: string,
  ): Promise<boolean> {
    await this.mfaService.generateAndSendOtp(userId, 'LOGIN_MFA');
    return true;
  }

  @Mutation(() => AuthTokens)
  @UseGuards(MfaGuard)
  async verifyLoginOtp(
    @CurrentUser() userId: string,
    @Args('code') code: string,
  ): Promise<AuthTokens> {
    await this.mfaService.verifyOtp(userId, code, 'LOGIN_MFA');
    return this.authService.issueTokens(userId);
  }

  @Mutation(() => AuthTokens)
  @UseGuards(MfaGuard)
  async verifyBackupCodeLogin(
    @CurrentUser() userId: string,
    @Args('code') code: string,
  ): Promise<AuthTokens> {
    const isValid = await this.mfaService.verifyBackupCode(userId, code);
    if (!isValid) throw new BadRequestException('Invalid backup code');
    return this.authService.issueTokens(userId);
  }

  // --- Once logged in, from account settings ---

  @Mutation(() => BackupCodesResponse)
  @UseGuards(GqlAuthGuard)
  async generateBackupCodes(
    @CurrentUser() user: UserDocument,
  ): Promise<BackupCodesResponse> {
    return this.mfaService.generateBackupCodes(user._id.toString());
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async sendEmailVerificationOtp(
    @CurrentUser() user: UserDocument,
  ): Promise<boolean> {
    await this.mfaService.generateAndSendOtp(
      user._id.toString(),
      'EMAIL_VERIFICATION',
    );
    return true;
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async verifyEmailOtp(
    @CurrentUser() user: UserDocument,
    @Args('code') code: string,
  ): Promise<boolean> {
    return this.mfaService.verifyOtp(
      user._id.toString(),
      code,
      'EMAIL_VERIFICATION',
    );
  }
}