import { Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ENV } from '../../../constants/env';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../business/contracts/providers/http.contract';
import { CharacterDTO, CharacterPaginationDTO } from '../dtos/character.dto';
import { firstValueFrom } from 'rxjs';
import { zodValidation } from '../../../utils/zodValidation';
import { ICharacter } from '../../../domain/entities/character.entity';
import {
  KeyValueStorageProvider,
  KeyValueStorageProviderToken,
} from '../../../business/contracts/providers/key-value-storage.contract';

export class RickAndMortyService {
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

  async getRandom(): Promise<ICharacter> {
    const url = `${this.RICK_N_MORTY_API_URL}?page=1`;
    // Ping cache for cached data
    const cacheResult =
      await this.cacheProvider.get<CharacterPaginationDTO>(url);

    if (cacheResult) {
      const { results } = CharacterPaginationDTO.parse(cacheResult);

      const randomCharacter = this.selectRandomChar(results);

      // * Um ponto de melhoria seria transformar atraves de uma classe de parsing
      return {
        name: randomCharacter.name,
        image: randomCharacter.image,
        species: randomCharacter.species,
      };
    }

    const response = this.httpProvider
      .get(url)
      .pipe(zodValidation(CharacterPaginationDTO));

    const data = await firstValueFrom(response);

    // Cache results
    await this.cacheProvider.set(url, data);

    const randomCharacter = this.selectRandomChar(data.results);

    // * Um ponto de melhoria seria transformar atraves de uma classe de parsing
    return {
      name: randomCharacter.name,
      image: randomCharacter.image,
      species: randomCharacter.species,
    };
  }

  async searchByCharacter(characterName: string): Promise<ICharacter> {
    const response = this.httpProvider
      .get(`${this.RICK_N_MORTY_API_URL}?page=1&name=${characterName}`)
      .pipe(zodValidation(CharacterPaginationDTO));

    const data = await firstValueFrom(response);

    const [character] = data.results;

    return {
      name: character.name,
      image: character.image,
      species: character.species,
    };
  }

  private selectRandomChar(characters: CharacterDTO[]): CharacterDTO {
    const MAX_CHARAC_PER_PAGE = characters.length;
    const randomCharacterIndex = Math.floor(
      Math.random() * MAX_CHARAC_PER_PAGE,
    );

    return characters[randomCharacterIndex];
  }
}
