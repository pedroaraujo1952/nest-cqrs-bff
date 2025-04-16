import { Module } from '@nestjs/common';
import { KnexModule } from 'nest-knexjs';
import * as knexConfig from '../../../../../knexfile';
import { FavoritePairsRepositoryToken } from 'src/modules/shared/contracts/repositories/pairs.repository';
import { KnexFavoritePairsRepository } from '../repositories/favorite-pairs.repository';

@Module({
  imports: [
    KnexModule.forRootAsync({
      useFactory: () => ({
        config: knexConfig,
      }),
    }),
  ],
  providers: [
    {
      provide: FavoritePairsRepositoryToken,
      useClass: KnexFavoritePairsRepository,
    },
  ],
  exports: [FavoritePairsRepositoryToken],
})
export class DatabaseModule {}
