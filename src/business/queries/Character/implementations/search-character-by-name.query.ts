import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ICharacter } from '../../../../domain/entities/character.entity';
import { SearchCharacterByNameQuery } from '../handler/search-character-by-name.handler';
import { ENV } from '../../../../constants/env';
import {
  KeyValueStorageProvider,
  KeyValueStorageProviderToken,
} from '../../../../business/contracts/providers/key-value-storage.contract';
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

    @Inject(KeyValueStorageProviderToken)
    private readonly cacheProvider: KeyValueStorageProvider,
  ) {
    this.RICK_N_MORTY_API_URL = this.configService.getOrThrow<string>(
      ENV.RICK_N_MORTY_API_URL,
    );
  }

  async execute({ name }: SearchCharacterByNameQuery): Promise<ICharacter> {
    const url = `${this.RICK_N_MORTY_API_URL}?page=1&name=${name}`;

    const cachedData =
      await this.cacheProvider.get<CharacterPaginationDTO>(url);

    if (cachedData) {
      const {
        results: [character],
      } = CharacterPaginationDTO.parse(cachedData);

      return {
        name: character.name,
        image: character.image,
        species: character.species,
      };
    }

    const response = this.httpProvider
      .get(url)
      .pipe(zodValidation(CharacterPaginationDTO));

    const data = await firstValueFrom(response);

    await this.cacheProvider.set(url, data);

    const [character] = data.results;

    return {
      name: character.name,
      image: character.image,
      species: character.species,
    };
  }
}
