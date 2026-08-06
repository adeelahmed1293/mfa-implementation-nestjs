import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OtpDocument = Otp & Document;

@Schema({ timestamps: true })
export class Otp {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  code: string; // hashed

  @Prop({
    enum: ['EMAIL_VERIFICATION', 'LOGIN_MFA', 'PASSWORD_RESET'],
    required: true,
  })
  type: string;

  @Prop({ required: true })
  expiresAt: Date;

  @Prop({ type: Date, default: null })
  usedAt: Date | null;
}

export const OtpSchema = SchemaFactory.createForClass(Otp);