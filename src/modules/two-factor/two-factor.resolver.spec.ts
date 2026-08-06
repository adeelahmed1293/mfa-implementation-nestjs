import { Test, TestingModule } from '@nestjs/testing';
import { TwoFactorResolver } from './two-factor.resolver';

describe('TwoFactorResolver', () => {
  let resolver: TwoFactorResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TwoFactorResolver],
    }).compile();

    resolver = module.get<TwoFactorResolver>(TwoFactorResolver);
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });
});
