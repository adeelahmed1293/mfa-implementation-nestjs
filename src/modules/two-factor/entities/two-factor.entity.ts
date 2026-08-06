import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class TwoFactorSetupResponse {
  @Field()
  qrCodeDataUrl: string;

  @Field()
  secret: string;
}