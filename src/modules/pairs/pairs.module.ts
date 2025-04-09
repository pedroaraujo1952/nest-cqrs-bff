import { Module } from '@nestjs/common';
import { CatsModule } from '../cats/cats.module';
import { PairsControllerV1 } from './v1/pairs.controller';
import { RickAndMortyModule } from '../rickandmorty/rickandmorty.module';

@Module({
  imports: [CatsModule, RickAndMortyModule],
  controllers: [PairsControllerV1],
})
export class PairsModule {}
