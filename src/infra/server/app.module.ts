import { Module } from '@nestjs/common';
import { CatsModule } from '../../modules/cats/cats.module';
import { RickAndMortyModule } from '../../modules/rickandmorty/rickandmorty.module';
import { HttpModule } from '../providers/http/http.module';

@Module({
  imports: [HttpModule, CatsModule, RickAndMortyModule],
})
export class AppModule {}
