import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class User {
  @Field(() => ID)
  id: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  emailVerifiedAt?: Date;

  @Field({ nullable: true })
  twoFactorEnabledAt?: Date;

  @Field()
  isEmailVerified: boolean;

  @Field()
  isTwoFactorEnabled: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;

  // password, twoFactorSecret, backupCodes[].code are NEVER exposed
}