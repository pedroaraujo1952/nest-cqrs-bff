import { Module } from '@nestjs/common';
import { PairsModule } from 'src/modules/pairs/pairs.module';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { ExceptionsFilter } from '../modules/shared/infra/errors/exception.filter';
import { CqrsModule } from '@nestjs/cqrs';
import { CatsModule } from 'src/modules/cats/cats.module';
import { RickAndMortyModule } from 'src/modules/rickandmorty/rickandmorty.module';

@Module({
  imports: [
    ConfigModule.forRoot({ expandVariables: true, isGlobal: true }),
    CqrsModule.forRoot(),

    PairsModule,
    CatsModule,
    RickAndMortyModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: ExceptionsFilter,
    },
  ],
})
export class AppModule {}
