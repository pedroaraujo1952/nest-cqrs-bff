import { Inject } from '@nestjs/common';
import { ICat } from 'src/domain/entities/cat.entity';
import { ICharacter } from 'src/domain/entities/character.entity';
import { CatsService } from 'src/modules/cats/services/cats.service';
import { RickAndMortyService } from 'src/modules/rickandmorty/services/rickandmorty.service';

export interface IPair {
  character: ICharacter;
  cat: ICat;
}

export interface ISearchPair {
  // ...paginationData
  data: IPair;
}

export interface ISearchParams {
  catBreed?: string;
  characterName?: string;
}

export class PairsComposer {
  constructor(
    @Inject(CatsService)
    private readonly catsService: CatsService,

    @Inject(RickAndMortyService)
    private readonly rickAndMortyService: RickAndMortyService,
  ) {}

  async pair(): Promise<IPair> {
    const [character, cat] = await Promise.all([
      this.rickAndMortyService.getRandom(),
      this.catsService.getRandom(),
    ]);

    return { character, cat };
  }

  async search({
    characterName,
    catBreed,
  }: ISearchParams): Promise<ISearchPair> {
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

    return { data: { character, cat } };
  }
}
