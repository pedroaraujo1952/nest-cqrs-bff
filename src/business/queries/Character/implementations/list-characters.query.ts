import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ListCharactersQuery } from '../handler/list-characters.handler';
import { ICharacter } from '../../../../domain/entities/character.entity';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { ConfigService } from '@nestjs/config';
import { ENV } from '../../../../constants/env';
import { Inject } from '@nestjs/common';
import { zodValidation } from '../../../../utils/zodValidation';
import { CharacterPaginationDTO } from '../../../../modules/rickandmorty/dtos/character.dto';
import { firstValueFrom } from 'rxjs';

@QueryHandler(ListCharactersQuery)
export class ListCharactersHandler
  implements IQueryHandler<ListCharactersQuery>
{
  private readonly RICK_N_MORTY_API_URL: string;
  private readonly PER_PAGE_CHARACTERS = 20;

  constructor(
    private readonly configService: ConfigService,

    @Inject(HttpProviderToken)
    private readonly httpProvider: HttpProvider,
  ) {
    this.RICK_N_MORTY_API_URL = this.configService.getOrThrow<string>(
      ENV.RICK_N_MORTY_API_URL,
    );
  }

  async execute({
    limit = this.PER_PAGE_CHARACTERS,
    page = 1,
  }: ListCharactersQuery): Promise<ICharacter[]> {
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit - 1;

    const startPage = Math.floor(startIndex / this.PER_PAGE_CHARACTERS) + 1;
    const endPage = Math.floor(endIndex / this.PER_PAGE_CHARACTERS) + 1;

    const characters: ICharacter[] = [];
    for (let i = startPage; i <= endPage; i++) {
      const url = `${this.RICK_N_MORTY_API_URL}?page=${i}`;

      const data = (await this.httpProvider.get(url)).pipe(
        zodValidation(CharacterPaginationDTO),
      );

      const { results } = await firstValueFrom(data);

      const formattedCharacters = results.map(
        (data): ICharacter => ({
          name: data.name,
          image: data.image,
          species: data.species,
        }),
      );

      characters.push(...formattedCharacters);
    }

    const localStartIndex = startIndex % this.PER_PAGE_CHARACTERS;
    const localEndIndex = Math.min(localStartIndex + limit, characters.length);

    const paginatedCharacters = characters.slice(
      localStartIndex,
      localEndIndex,
    );

    return paginatedCharacters;
  }
}
