import { Module } from '@nestjs/common';
import { CatsModule } from '../cats/cats.module';
import { PairsControllerV1 } from './controllers/v1/pairs.controller';
import { RickAndMortyModule } from '../rickandmorty/rickandmorty.module';
import { GetPairsQueryHandler } from 'src/business/queries/implementations/get-pairs.query';
import { CqrsModule } from '@nestjs/cqrs';

@Module({
  imports: [CatsModule, RickAndMortyModule, CqrsModule],
  providers: [GetPairsQueryHandler],
  controllers: [PairsControllerV1],
})
export class PairsModule {}
