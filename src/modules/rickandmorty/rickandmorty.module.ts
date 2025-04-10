import { Module } from '@nestjs/common';
import { RickAndMortyService } from './services/rickandmorty.service';

@Module({
  providers: [RickAndMortyService],
  exports: [RickAndMortyService],
})
export class RickAndMortyModule {}
