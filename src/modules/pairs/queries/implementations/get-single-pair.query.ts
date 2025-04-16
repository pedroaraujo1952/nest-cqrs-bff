import { IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { GetSinglePairQuery } from '../handlers/get-single-pair.handler';
import { IPair } from '../../../../domain/entities/pair.entity';
import { SearchCharacterByNameQuery } from '../../../../modules/rickandmorty/queries/handler/search-character-by-name.handler';
import { GetRandomCharacterQuery } from '../../../../modules/rickandmorty/queries/handler/get-random-character.handler';
import { SearchCatByBreedQuery } from '../../../../modules/cats/queries/handlers/search-cat-by-breed.handler';
import { GetRandomCatQuery } from '../../../../modules/cats/queries/handlers/get-random-cat.handler';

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
