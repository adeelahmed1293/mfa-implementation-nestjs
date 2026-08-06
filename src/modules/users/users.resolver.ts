import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';
import { UpdateUserInput } from './dto/update-user.input';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User as UserDocument } from './schemas/user.schema';

@Resolver(() => User)
export class UsersResolver {
  constructor(private usersService: UsersService) {}

  @Query(() => User)
  @UseGuards(GqlAuthGuard)
  async me(@CurrentUser() user: UserDocument): Promise<User> {
    return this.usersService.toGraphQL(user);
  }

  @Mutation(() => User)
  @UseGuards(GqlAuthGuard)
  async updateProfile(
    @CurrentUser() user: UserDocument,
    @Args('input') input: UpdateUserInput,
  ): Promise<User> {
    const updated = await this.usersService.updateProfile(user._id.toString(), input);
    return this.usersService.toGraphQL(updated);
  }
}