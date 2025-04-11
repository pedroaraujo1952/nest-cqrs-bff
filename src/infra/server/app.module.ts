import { Module } from '@nestjs/common';
import { HttpModule } from '../providers/http/http.module';
import { PairsModule } from 'src/modules/pairs/pairs.module';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { ExceptionsFilter } from '../errors/exception.filter';
import { GetPairsQueryHandler } from 'src/business/queries/implementations/get-pairs.query';
import { GetRandomCatHandler } from 'src/business/queries/implementations/get-random-cat.query';
import { SearchCatByBreedHandler } from 'src/business/queries/implementations/search-cat-by-breed.query';
import { CqrsModule } from '@nestjs/cqrs';
import { KeyValueStorageModule } from '../providers/KeyValueStorage/key-value-storage.module';
import { GetRandomCharacterHandler } from 'src/business/queries/implementations/get-random-character.query';
import { SearchCharacterByNameHandler } from 'src/business/queries/implementations/search-character-by-name.query';
import { ListCatBreedsHandler } from 'src/business/queries/implementations/list-cat-breeds.query';
import { CatsModule } from 'src/modules/cats/cats.module';

@Module({
  imports: [
    HttpModule,
    ConfigModule.forRoot({ expandVariables: true, isGlobal: true }),
    CqrsModule.forRoot(),
    KeyValueStorageModule,

    PairsModule,
    CatsModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: ExceptionsFilter,
    },

    // CQRS Query Handlers
    GetPairsQueryHandler,
    GetRandomCatHandler,
    SearchCatByBreedHandler,
    GetRandomCharacterHandler,
    SearchCharacterByNameHandler,
    ListCatBreedsHandler,
  ],
})
export class AppModule {}
