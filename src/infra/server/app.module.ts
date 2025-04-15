import { Module } from '@nestjs/common';
import { HttpModule } from '../providers/http/http.module';
import { PairsModule } from 'src/modules/pairs/pairs.module';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { ExceptionsFilter } from '../errors/exception.filter';
import { GetSinglePairHandler } from 'src/business/queries/Pair/implementations/get-single-pair.query';
import { GetRandomCatHandler } from 'src/business/queries/Cat/implementations/get-random-cat.query';
import { SearchCatByBreedHandler } from 'src/business/queries/Cat/implementations/search-cat-by-breed.query';
import { CqrsModule } from '@nestjs/cqrs';
import { KeyValueStorageModule } from '../providers/KeyValueStorage/key-value-storage.module';
import { GetRandomCharacterHandler } from 'src/business/queries/Character/implementations/get-random-character.query';
import { SearchCharacterByNameHandler } from 'src/business/queries/Character/implementations/search-character-by-name.query';
import { ListCatBreedsHandler } from 'src/business/queries/Cat/implementations/list-cat-breeds.query';
import { CatsModule } from 'src/modules/cats/cats.module';
import { GetPairsHandler } from 'src/business/queries/Pair/implementations/get-pairs.query';
import { ListCatsHandler } from 'src/business/queries/Cat/implementations/list-cats.query';
import { ListCharactersHandler } from 'src/business/queries/Character/implementations/list-characters.query';
import { DatabaseModule } from '../database/database.module';
import { FavoritePairHandler } from 'src/business/commands/Pairs/implementations/favorite-pair.command';
import { ListFavoritePairsHandler } from 'src/business/queries/Pair/implementations/list-favorite-pairs.query';

@Module({
  imports: [
    HttpModule,
    ConfigModule.forRoot({ expandVariables: true, isGlobal: true }),
    CqrsModule.forRoot(),
    KeyValueStorageModule,
    DatabaseModule,

    PairsModule,
    CatsModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: ExceptionsFilter,
    },

    // CQRS Query Handlers
    GetSinglePairHandler,
    GetRandomCatHandler,
    SearchCatByBreedHandler,
    GetRandomCharacterHandler,
    SearchCharacterByNameHandler,
    ListCatBreedsHandler,
    GetPairsHandler,
    ListCatsHandler,
    ListCharactersHandler,
    FavoritePairHandler,
    ListFavoritePairsHandler,
  ],
})
export class AppModule {}
