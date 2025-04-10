import { Module } from '@nestjs/common';
import { HttpModule } from '../providers/http/http.module';
import { PairsModule } from 'src/modules/pairs/pairs.module';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { ExceptionsFilter } from '../errors/exception.filter';

@Module({
  imports: [
    // Global Modules
    HttpModule,
    ConfigModule.forRoot({ expandVariables: true, isGlobal: true }),

    PairsModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: ExceptionsFilter,
    },
  ],
})
export class AppModule {}
