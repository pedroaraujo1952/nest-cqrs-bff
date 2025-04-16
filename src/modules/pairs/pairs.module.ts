import { Module } from '@nestjs/common';
import { PairsControllerV1 } from './controllers/v1/pairs.controller';
import { GetSinglePairHandler } from './queries/implementations/get-single-pair.query';
import { GetPairsHandler } from './queries/implementations/get-pairs.query';
import { FavoritePairHandler } from './commands/implementations/favorite-pair.command';
import { ListFavoritePairsHandler } from './queries/implementations/list-favorite-pairs.query';
import { DatabaseModule } from './infra/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [PairsControllerV1],
  providers: [
    GetSinglePairHandler,
    GetPairsHandler,
    FavoritePairHandler,
    ListFavoritePairsHandler,
  ],
})
export class PairsModule {}
