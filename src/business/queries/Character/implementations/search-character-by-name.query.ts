import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ICharacter } from '../../../../domain/entities/character.entity';
import { SearchCharacterByNameQuery } from '../handler/search-character-by-name.handler';
import { ENV } from '../../../../constants/env';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { ConfigService } from '@nestjs/config';
import { zodValidation } from '../../../../utils/zodValidation';
import { CharacterPaginationDTO } from '../../../../modules/rickandmorty/dtos/character.dto';
import { firstValueFrom } from 'rxjs';
import { Inject } from '@nestjs/common';

@QueryHandler(SearchCharacterByNameQuery)
export class SearchCharacterByNameHandler
  implements IQueryHandler<SearchCharacterByNameQuery>
{
  private readonly RICK_N_MORTY_API_URL: string;

  constructor(
    private readonly configService: ConfigService,

    @Inject(HttpProviderToken)
    private readonly httpProvider: HttpProvider,
  ) {
    this.RICK_N_MORTY_API_URL = this.configService.getOrThrow<string>(
      ENV.RICK_N_MORTY_API_URL,
    );
  }

  async execute({ name }: SearchCharacterByNameQuery): Promise<ICharacter> {
    const url = `${this.RICK_N_MORTY_API_URL}?page=1&name=${name}`;

    const response = (await this.httpProvider.get(url)).pipe(
      zodValidation(CharacterPaginationDTO),
    );

    const data = await firstValueFrom(response);

    const [character] = data.results;

    return {
      name: character.name,
      image: character.image,
      species: character.species,
    };
  }
}
