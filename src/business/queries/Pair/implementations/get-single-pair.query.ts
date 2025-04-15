import { IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { GetSinglePairQuery } from '../handlers/get-single-pair.handler';
import { SearchCharacterByNameQuery } from '../../Character/handler/search-character-by-name.handler';
import { GetRandomCharacterQuery } from '../../Character/handler/get-random-character.handler';
import { SearchCatByBreedQuery } from '../../Cat/handlers/search-cat-by-breed.handler';
import { GetRandomCatQuery } from '../../Cat/handlers/get-random-cat.handler';
import { IPair } from 'src/domain/entities/pair.entity';

@QueryHandler(GetSinglePairQuery)
export class GetSinglePairHandler implements IQueryHandler<GetSinglePairQuery> {
  constructor(private queryBus: QueryBus) {}

  async execute({
    catBreed,
    characterName,
  }: GetSinglePairQuery): Promise<IPair> {
    const getCharacterPromise = characterName
      ? this.queryBus.execute(new SearchCharacterByNameQuery(characterName))
      : this.queryBus.execute(new GetRandomCharacterQuery());

    const getCatPromise = catBreed
      ? this.queryBus.execute(new SearchCatByBreedQuery(catBreed))
      : this.queryBus.execute(new GetRandomCatQuery());

    const [character, cat] = await Promise.all([
      getCharacterPromise,
      getCatPromise,
    ]);

    return { character, cat };
  }
}
