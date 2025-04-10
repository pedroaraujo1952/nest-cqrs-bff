import { Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ENV } from 'src/constants/env';
import {
  HttpProvider,
  HttpProviderToken,
} from 'src/domain/contracts/providers/http.contract';
import { CharacterPaginationDTO } from '../dtos/character.dto';
import { firstValueFrom } from 'rxjs';
import { zodValidation } from 'src/utils/zodValidation';
import { ICharacter } from 'src/domain/entities/character.entity';

export class RickAndMortyService {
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

  async getRandom(): Promise<ICharacter> {
    const response = this.httpProvider
      .get(`${this.RICK_N_MORTY_API_URL}?page=1`)
      .pipe(zodValidation(CharacterPaginationDTO));

    const data = await firstValueFrom(response);

    const MAX_CHARAC_PER_PAGE = data.results.length;
    const randomCharacterIndex = Math.floor(
      Math.random() * MAX_CHARAC_PER_PAGE,
    );

    const randomCharacter = data.results[randomCharacterIndex];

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
}
