import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetPairsQuery } from '../handlers/get-pairs.handler';
import { IPairDto } from 'src/business/dtos/pair.dto';
import { CatsService } from 'src/modules/cats/services/cats.service';
import { RickAndMortyService } from 'src/modules/rickandmorty/services/rickandmorty.service';

@QueryHandler(GetPairsQuery)
export class GetPairsQueryHandler implements IQueryHandler<GetPairsQuery> {
  constructor(
    private readonly catsService: CatsService,
    private readonly rickAndMortyService: RickAndMortyService,
  ) {}

  async execute({
    catBreed,
    characterName,
  }: GetPairsQuery): Promise<IPairDto[]> {
    const getCharacterPromise = characterName
      ? this.rickAndMortyService.searchByCharacter(characterName)
      : this.rickAndMortyService.getRandom();

    const getCatPromise = catBreed
      ? this.catsService.searchByBreed(catBreed)
      : this.catsService.getRandom();

    const [character, cat] = await Promise.all([
      getCharacterPromise,
      getCatPromise,
    ]);

    return [{ character, cat }];
  }
}
