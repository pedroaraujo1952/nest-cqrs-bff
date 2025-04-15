import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ICharacter } from '../../../../domain/entities/character.entity';
import { GetRandomCharacterQuery } from '../handler/get-random-character.handler';
import { ConfigService } from '@nestjs/config';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { ENV } from '../../../../constants/env';
import { Inject } from '@nestjs/common';
import {
  CharacterDTO,
  CharacterPaginationDTO,
} from '../../../../modules/rickandmorty/dtos/character.dto';
import { zodValidation } from '../../../../utils/zodValidation';
import { firstValueFrom } from 'rxjs';

@QueryHandler(GetRandomCharacterQuery)
export class GetRandomCharacterHandler
  implements IQueryHandler<GetRandomCharacterQuery>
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

  async execute(): Promise<ICharacter> {
    const url = `${this.RICK_N_MORTY_API_URL}?page=1`;

    const response = (await this.httpProvider.get(url)).pipe(
      zodValidation(CharacterPaginationDTO),
    );

    const data = await firstValueFrom(response);

    const randomCharacter = this.selectRandomChar(data.results);

    // * Um ponto de melhoria seria transformar atraves de uma classe de parsing
    return {
      name: randomCharacter.name,
      image: randomCharacter.image,
      species: randomCharacter.species,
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
