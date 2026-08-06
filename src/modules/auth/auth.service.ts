import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UsersService } from '../users/users.service';
import { SignupInput } from './dto/signup.input';
import { LoginInput } from './dto/login.input';
import { LoginResponse, AuthTokens } from './entities/auth.entity';
import {
  RefreshToken,
  RefreshTokenDocument,
} from './schemas/refresh-token.schema';
import { User as UserEntity } from '../users/entities/user.entity';
import { HashUtil } from '../../shared/utils/hash.util';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    @InjectModel(RefreshToken.name)
    private refreshTokenModel: Model<RefreshTokenDocument>,
    private configService: ConfigService,
  ) {}

  async signup(input: SignupInput): Promise<UserEntity> {
    const existing = await this.usersService.findByEmail(input.email);
    if (existing) {
      throw new BadRequestException('Email already registered');
    }

    const hashedPassword = await HashUtil.hashPassword(input.password);
    const user = await this.usersService.create(
      input.email,
      hashedPassword,
      input.name,
    );

    // TODO: Delegate to MfaService to send email verification OTP
    // await mfaService.generateAndSendOtp(user._id.toString(), 'EMAIL_VERIFICATION');

    return this.usersService.toGraphQL(user);
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<{ id: string; email: string } | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;

    const isPasswordValid = await HashUtil.comparePassword(
      password,
      user.password,
    );
    if (!isPasswordValid) return null;

    return { id: user._id.toString(), email: user.email };
  }

  async login(input: LoginInput): Promise<LoginResponse> {
    const validated = await this.validateUser(input.email, input.password);
    if (!validated) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const user = await this.usersService.findById(validated.id);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Check if email is verified (optional, depends on your flow)
    // if (!user.emailVerifiedAt) {
    //   throw new BadRequestException('Email not verified');
    // }

    const requiresTwoFactor = !!user.twoFactorEnabledAt;
    const requiresMfa = (user.backupCodes?.length ?? 0) > 0 || requiresTwoFactor;

    if (requiresTwoFactor || requiresMfa) {
      const tempToken = await this.issueTempToken(validated.id);
      return {
        requiresTwoFactor,
        requiresMfa,
        tempToken,
      };
    }

    const tokens = await this.issueTokens(validated.id);
    return {
      requiresTwoFactor: false,
      requiresMfa: false,
      tokens,
    };
  }

  async issueTokens(userId: string, userAgent?: string): Promise<AuthTokens> {
    const accessToken = this.jwtService.sign(
      { sub: userId },
      {
        secret: this.configService.get('jwt.accessSecret'),
        expiresIn: this.configService.get('jwt.accessExpiresIn'),
      },
    );

    const refreshTokenString = this.jwtService.sign(
      { sub: userId },
      {
        secret: this.configService.get('jwt.refreshSecret'),
        expiresIn: this.configService.get('jwt.refreshExpiresIn'),
      },
    );

    const hashedRefreshToken = await HashUtil.hashPassword(refreshTokenString);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await this.refreshTokenModel.create({
      userId,
      tokenHash: hashedRefreshToken,
      expiresAt,
      userAgent,
    });

    return {
      accessToken,
      refreshToken: refreshTokenString,
    };
  }

  async issueTempToken(userId: string): Promise<string> {
    return this.jwtService.sign(
      { sub: userId, purpose: 'MFA' },
      {
        secret: this.configService.get('jwt.tempSecret'),
        expiresIn: this.configService.get('jwt.tempExpiresIn'),
      },
    );
  }

  async verifyTempToken(token: string): Promise<string> {
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('jwt.tempSecret'),
      });
      return payload.sub;
    } catch {
      throw new UnauthorizedException('Invalid or expired temp token');
    }
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('jwt.refreshSecret'),
      });

      const refreshTokenDoc = await this.refreshTokenModel.findOne({
        userId: payload.sub,
      });

      if (!refreshTokenDoc || refreshTokenDoc.revokedAt || new Date() > refreshTokenDoc.expiresAt) {
        throw new UnauthorizedException('Refresh token invalid or revoked');
      }

      // Refresh token rotation
      await this.refreshTokenModel.updateOne(
        { _id: refreshTokenDoc._id },
        { revokedAt: new Date() },
      );

      return this.issueTokens(payload.sub);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, refreshToken: string): Promise<boolean> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('jwt.refreshSecret'),
      });

      await this.refreshTokenModel.updateOne(
        { userId, tokenHash: refreshToken },
        { revokedAt: new Date() },
      );

      return true;
    } catch {
      return false;
    }
  }
}