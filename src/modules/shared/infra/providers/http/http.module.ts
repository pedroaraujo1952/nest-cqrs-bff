import { Global, Module } from '@nestjs/common';
import { AxiosProvider } from './axios.provider';
import { HttpModule as NestHttpModule } from '@nestjs/axios';
import { HttpProviderToken } from 'src/modules/shared/contracts/providers/http.contract';
import { KeyValueStorageModule } from '../KeyValueStorage/key-value-storage.module';

@Global()
@Module({
  imports: [NestHttpModule, KeyValueStorageModule],
  providers: [
    {
      provide: HttpProviderToken,
      useClass: AxiosProvider,
    },
  ],
  exports: [HttpProviderToken],
})
export class HttpModule {}
