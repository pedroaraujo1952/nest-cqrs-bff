import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ENV } from 'src/constants/env';
import { KeyValueStorageProvider } from 'src/modules/shared/contracts/providers/key-value-storage.contract';

export class RedisProvider implements KeyValueStorageProvider {
  private readonly DEFAULT_TTL = 60000;
  constructor(
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,

    private readonly configService: ConfigService,
  ) {}

  async get<T>(key: string): Promise<T> {
    return (await this.cacheManager.get<T>(key)) as T;
  }
  async set<T>(key: string, value: T): Promise<void> {
    const TTL =
      this.configService.get<number>(ENV.REDIS_TTL) || this.DEFAULT_TTL;

    await this.cacheManager.set<T>(key, value, TTL);
  }
}
