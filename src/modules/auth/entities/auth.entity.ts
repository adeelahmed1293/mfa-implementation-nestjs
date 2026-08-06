import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class AuthTokens {
  @Field()
  accessToken: string;

  @Field()
  refreshToken: string;
}

@ObjectType()
export class LoginResponse {
  @Field()
  requiresTwoFactor: boolean;

  @Field()
  requiresMfa: boolean;

  @Field({ nullable: true })
  tempToken?: string;

  @Field(() => AuthTokens, { nullable: true })
  tokens?: AuthTokens;
}