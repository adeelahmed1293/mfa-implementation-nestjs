import { InputType, Field } from '@nestjs/graphql';
import { IsOptional, Length } from 'class-validator';

@InputType()
export class UpdateUserInput {
  @Field({ nullable: true })
  @IsOptional()
  @Length(2, 100)
  name?: string;
}