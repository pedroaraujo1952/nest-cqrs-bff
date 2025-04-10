import { CacheOptions } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import { Keyv } from 'keyv';
import { createKeyv } from '@keyv/redis';
import { CacheableMemory } from 'cacheable';
import { ENV } from 'src/constants/env';

export default (configService: ConfigService): CacheOptions => {
  return {
    stores: [
      createKeyv(configService.getOrThrow(ENV.REDIS_URL)),

      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      new Keyv({
        store: new CacheableMemory({ lruSize: 5000 }),
      }),
    ],
  };
};
