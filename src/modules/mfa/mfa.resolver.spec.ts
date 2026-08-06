import { Test, TestingModule } from '@nestjs/testing';
import { MfaResolver } from './mfa.resolver';

describe('MfaResolver', () => {
  let resolver: MfaResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MfaResolver],
    }).compile();

    resolver = module.get<MfaResolver>(MfaResolver);
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });
});
