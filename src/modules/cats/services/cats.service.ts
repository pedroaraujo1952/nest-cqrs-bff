import { Inject, NotFoundException } from '@nestjs/common';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../business/contracts/providers/http.contract';
import { CatBreedDTO, CatDTO } from '../dtos/cat.dto';
import { ConfigService } from '@nestjs/config';
import { ENV } from '../../../constants/env';
import { firstValueFrom } from 'rxjs';
import { zodValidation } from '../../../utils/zodValidation';
import { ICat } from '../../../domain/entities/cat.entity';
import {
  KeyValueStorageProvider,
  KeyValueStorageProviderToken,
} from '../../../business/contracts/providers/key-value-storage.contract';

export class CatsService {
  private readonly CATS_API_TOKEN: string;

  private readonly CATS_ENDPOINT: string;
  private readonly CAT_BREEDS_ENDPOINT: string;

  constructor(
    private readonly configService: ConfigService,

    @Inject(HttpProviderToken)
    private readonly httpProvider: HttpProvider,

    @Inject(KeyValueStorageProviderToken)
    private readonly cacheProvider: KeyValueStorageProvider,
  ) {
    this.CATS_API_TOKEN = this.configService.getOrThrow<string>(
      ENV.CATS_API_TOKEN,
    );

    // * Talvez dependendo, separar em 2 envs diferentes
    this.CATS_ENDPOINT = `${this.configService.getOrThrow<string>(ENV.CATS_API_URL)}/images/search`;
    this.CAT_BREEDS_ENDPOINT = `${this.configService.getOrThrow<string>(ENV.CATS_API_URL)}/breeds`;
  }

  // * Se for adicionado Cache a esse service perderá a sua utilidade no momento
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
    const url = `${this.CATS_ENDPOINT}?breed_ids=${breed}&limit=1`;

    // Ping cache for cached data
    const cacheResult = await this.cacheProvider.get<CatDTO>(url);

    if (cacheResult) {
      const cat = CatDTO.parse(cacheResult);

      // * Um ponto de melhoria seria transformar atraves de uma classe de parsing
      return {
        id: cat.id,
        image: cat.url,
      };
    }

    const result = this.httpProvider
      .get(url, {
        'x-api-key': this.CATS_API_TOKEN,
      })
      .pipe(zodValidation(CatDTO.array()));

    const [cat] = await firstValueFrom(result);

    // Cache results
    await this.cacheProvider.set<CatDTO>(url, cat);

    if (!cat) {
      throw new NotFoundException('Cat not found');
    }

    // * Um ponto de melhoria seria transformar atraves de uma classe de parsing
    return {
      id: cat.id,
      image: cat.url,
    };
  }

  async listBreeds(): Promise<ICat['breed'][]> {
    const url = `${this.CAT_BREEDS_ENDPOINT}`;

    // Ping cache for cached data
    const cacheResult = await this.cacheProvider.get<CatBreedDTO[]>(url);

    if (cacheResult) {
      const breed = CatBreedDTO.array().parse(cacheResult);

      // * Um ponto de melhoria seria transformar atraves de uma classe de parsing
      return breed;
    }

    const result = this.httpProvider
      .get(url, { 'x-api-key': this.CATS_API_TOKEN })
      .pipe(zodValidation(CatBreedDTO.array()));

    const breeds = await firstValueFrom(result);

    await this.cacheProvider.set(url, breeds);

    return breeds;
  }
}
