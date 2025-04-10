import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisProvider } from './redis.provider';
import { CacheModule } from '@nestjs/cache-manager';
import redisConfig from 'src/infra/config/redis.config';
import { KeyValueStorageProviderToken } from '../../../business/contracts/providers/key-value-storage.contract';

@Module({
  imports: [
    CacheModule.registerAsync({
      inject: [ConfigService],
      useFactory: () => redisConfig,
    }),
  ],
  providers: [
    {
      provide: KeyValueStorageProviderToken,
      useClass: RedisProvider,
    },
  ],
  exports: [KeyValueStorageProviderToken],
})
export class KeyValueStorageModule {}
