import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class BackupCode {
  @Prop({ required: true })
  code: string; // hashed

  @Prop({ type: Date, default: null })
  usedAt: Date | null;
}

export const BackupCodeSchema = SchemaFactory.createForClass(BackupCode);

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string; // hashed

  @Prop()
  name: string;

  @Prop({ type: Date, default: null })
  emailVerifiedAt: Date | null;

  @Prop({ type: Date, default: null })
  twoFactorEnabledAt: Date | null;

  @Prop()
  twoFactorSecret: string; // otplib secret

  @Prop({ type: [BackupCodeSchema], default: [] })
  backupCodes: BackupCode[];

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);