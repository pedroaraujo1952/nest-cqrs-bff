import { Inject, NotFoundException } from '@nestjs/common';
import {
  HttpProvider,
  HttpProviderToken,
} from 'src/domain/contracts/providers/http.contract';
import { CatBreedDTO, CatDTO } from '../dtos/cat.dto';
import { ConfigService } from '@nestjs/config';
import { ENV } from 'src/constants/env';
import { firstValueFrom } from 'rxjs';
import { zodValidation } from 'src/utils/zodValidation';
import { ICat } from 'src/domain/entities/cat.entity';

export class CatsService {
  private readonly CATS_API_TOKEN: string;

  private readonly CATS_ENDPOINT: string;
  private readonly CAT_BREEDS_ENDPOINT: string;

  constructor(
    private readonly configService: ConfigService,

    @Inject(HttpProviderToken)
    private readonly httpProvider: HttpProvider,
  ) {
    this.CATS_API_TOKEN = this.configService.getOrThrow<string>(
      ENV.CATS_API_TOKEN,
    );

    // Talvez dependendo, separar em 2 envs diferentes
    this.CATS_ENDPOINT = `${this.configService.getOrThrow<string>(ENV.CATS_API_URL)}/images/search`;
    this.CAT_BREEDS_ENDPOINT = `${this.configService.getOrThrow<string>(ENV.CATS_API_URL)}/breeds`;
  }

  async getRandom(): Promise<ICat> {
    const result = this.httpProvider
      .get(`${this.CATS_ENDPOINT}?limit=1`, {
        'x-api-key': this.CATS_API_TOKEN,
      })
      .pipe(zodValidation(CatDTO.array()));

    const [cat] = await firstValueFrom(result);

    if (!cat) {
      throw new NotFoundException('Cat not found');
    }

    return {
      id: cat.id,
      image: cat.url,
    };
  }

  async searchByBreed(breed: string): Promise<ICat> {
    const result = this.httpProvider
      .get(`${this.CATS_ENDPOINT}?breed_ids=${breed}&limit=1`, {
        'x-api-key': this.CATS_API_TOKEN,
      })
      .pipe(zodValidation(CatDTO.array()));

    const [cat] = await firstValueFrom(result);

    if (!cat) {
      throw new NotFoundException('Cat not found');
    }

    return {
      id: cat.id,
      image: cat.url,
    };
  }

  async listBreeds(): Promise<ICat['breed'][]> {
    const result = this.httpProvider
      .get(`${this.CAT_BREEDS_ENDPOINT}`, {
        'x-api-key': this.CATS_API_TOKEN,
      })
      .pipe(zodValidation(CatBreedDTO.array()));

    const breeds = await firstValueFrom(result);

    return breeds;
  }
}
