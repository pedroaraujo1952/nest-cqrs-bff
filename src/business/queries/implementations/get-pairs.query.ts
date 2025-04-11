import { IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { GetPairsQuery } from '../handlers/get-pairs.handler';
import { IPairDto } from 'src/business/dtos/pair.dto';
import { GetRandomCatQuery } from '../handlers/get-random-cat.handler';
import { SearchCatByBreedQuery } from '../handlers/search-cat-by-breed.handler';
import { SearchCharacterByNameQuery } from '../handlers/search-character-by-name.handler';
import { GetRandomCharacterQuery } from '../handlers/get-random-character.handler';

@QueryHandler(GetPairsQuery)
export class GetPairsQueryHandler implements IQueryHandler<GetPairsQuery> {
  constructor(private queryBus: QueryBus) {}

  async execute({
    catBreed,
    characterName,
  }: GetPairsQuery): Promise<IPairDto[]> {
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

    return [{ character, cat }];
  }
}
