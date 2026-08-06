import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, MinLength, IsOptional, Length } from 'class-validator';

@InputType()
export class SignupInput {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @MinLength(8)
  password: string;

  @Field({ nullable: true })
  @IsOptional()
  @Length(2, 100)
  name?: string;
}