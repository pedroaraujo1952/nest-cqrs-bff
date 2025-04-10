import { Module } from '@nestjs/common';
import { CatsModule } from '../cats/cats.module';
import { PairsControllerV1 } from './controllers/v1/pairs.controller';
import { RickAndMortyModule } from '../rickandmorty/rickandmorty.module';
import { PairsComposer } from './composers/pairs.composer';

@Module({
  imports: [CatsModule, RickAndMortyModule],
  providers: [PairsComposer],
  controllers: [PairsControllerV1],
})
export class PairsModule {}
