import { Global, Module } from '@nestjs/common';
import { HttpProviderToken } from 'src/domain/contracts/providers/http.contract';
import { AxiosProvider } from './axios.provider';
import { HttpModule as NestHttpModule } from '@nestjs/axios';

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
