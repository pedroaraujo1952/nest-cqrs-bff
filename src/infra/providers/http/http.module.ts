import { Global, Module } from '@nestjs/common';
import { AxiosProvider } from './axios.provider';
import { HttpModule as NestHttpModule } from '@nestjs/axios';
import { HttpProviderToken } from 'src/business/contracts/providers/http.contract';

@Global()
@Module({
  imports: [NestHttpModule],
  providers: [
    {
      provide: HttpProviderToken,
      useClass: AxiosProvider,
    },
  ],
  exports: [HttpProviderToken],
})
export class HttpModule {}
