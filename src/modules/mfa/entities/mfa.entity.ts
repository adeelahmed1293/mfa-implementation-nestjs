import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class BackupCodesResponse {
  @Field(() => [String])
  codes: string[];
}