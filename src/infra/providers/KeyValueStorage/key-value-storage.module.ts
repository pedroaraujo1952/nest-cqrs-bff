import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisProvider } from './redis.provider';
import { KeyValueStorageProviderToken } from 'src/domain/contracts/providers/key-value-storage.contract';
import { CacheModule } from '@nestjs/cache-manager';
import redisConfig from 'src/infra/config/redis.config';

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
