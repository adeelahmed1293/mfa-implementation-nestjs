import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { UpdateUserInput } from './dto/update-user.input';
import { User as UserEntity } from './entities/user.entity';
import { HashUtil } from '../../shared/utils/hash.util';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(email: string, hashedPassword: string, name?: string): Promise<UserDocument> {
    const user = new this.userModel({ email, password: hashedPassword, name });
    return user.save();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email });
  }

  async updateProfile(userId: string, input: UpdateUserInput): Promise<UserDocument> {
    const updates: Record<string, unknown> = {};

    if (input.name !== undefined) updates.name = input.name;

    if (input.email !== undefined) {
      const existing = await this.userModel.findOne({ email: input.email, _id: { $ne: userId } });
      if (existing) throw new ConflictException('Email is already in use');
      updates.email = input.email;
      updates.emailVerifiedAt = null;
    }

    if (input.password !== undefined) {
      updates.password = await HashUtil.hashPassword(input.password);
    }

    const user = await this.userModel.findByIdAndUpdate(userId, updates, { new: true });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }



  async markEmailVerified(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, { emailVerifiedAt: new Date() });
  }




  async setTwoFactorSecret(userId: string, secret: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, { twoFactorSecret: secret });
  }




  async enableTwoFactor(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, { twoFactorEnabledAt: new Date() });
  }




  async disableTwoFactor(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      twoFactorEnabledAt: null,
      twoFactorSecret: null,
    });
  }



  async setBackupCodes(userId: string, hashedCodes: string[]): Promise<void> {
    const backupCodes = hashedCodes.map((code) => ({ code, usedAt: null }));
    await this.userModel.findByIdAndUpdate(userId, { backupCodes });
  }


  

  async markBackupCodeUsed(userId: string, codeIndex: number): Promise<void> {
    const update: Record<string, Date> = {};
    update[`backupCodes.${codeIndex}.usedAt`] = new Date();
    await this.userModel.findByIdAndUpdate(userId, { $set: update });
  }

  toGraphQL(user: UserDocument): UserEntity {
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      emailVerifiedAt: user.emailVerifiedAt ?? undefined,
      twoFactorEnabledAt: user.twoFactorEnabledAt ?? undefined,
      isEmailVerified: !!user.emailVerifiedAt,
      isTwoFactorEnabled: !!user.twoFactorEnabledAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}