import { IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { GetSinglePairQuery } from '../../handlers/Pair/get-single-pair.handler';
import { IPairDTO } from 'src/business/dtos/pair.dto';
import { GetRandomCatQuery } from '../../handlers/Cat/get-random-cat.handler';
import { SearchCatByBreedQuery } from '../../handlers/Cat/search-cat-by-breed.handler';
import { SearchCharacterByNameQuery } from '../../handlers/Character/search-character-by-name.handler';
import { GetRandomCharacterQuery } from '../../handlers/Character/get-random-character.handler';

@QueryHandler(GetSinglePairQuery)
export class GetSinglePairHandler implements IQueryHandler<GetSinglePairQuery> {
  constructor(private queryBus: QueryBus) {}

  async execute({
    catBreed,
    characterName,
  }: GetSinglePairQuery): Promise<IPairDTO> {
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
