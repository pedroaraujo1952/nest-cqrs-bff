import { Module } from '@nestjs/common';
import { GetRandomCharacterHandler } from './queries/implementations/get-random-character.query';
import { SearchCharacterByNameHandler } from './queries/implementations/search-character-by-name.query';
import { ListCharactersHandler } from './queries/implementations/list-characters.query';
import { HttpModule } from '../shared/infra/providers/http/http.module';

@Module({
  imports: [HttpModule],
  providers: [
    GetRandomCharacterHandler,
    SearchCharacterByNameHandler,
    ListCharactersHandler,
  ],
})
export class RickAndMortyModule {}
