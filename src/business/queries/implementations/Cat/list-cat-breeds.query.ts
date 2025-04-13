import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ICat } from 'src/domain/entities/cat.entity';
import { ListCatBreedsQuery } from '../../handlers/Cat/list-cat-breeds.handler';
import { Inject } from '@nestjs/common';
import {
  KeyValueStorageProvider,
  KeyValueStorageProviderToken,
} from 'src/business/contracts/providers/key-value-storage.contract';
import {
  HttpProvider,
  HttpProviderToken,
} from 'src/business/contracts/providers/http.contract';
import { ConfigService } from '@nestjs/config';
import { ENV } from 'src/constants/env';
import { CatBreedDTO } from 'src/modules/cats/dtos/cat.dto';
import { zodValidation } from 'src/utils/zodValidation';
import { firstValueFrom } from 'rxjs';

@QueryHandler(ListCatBreedsQuery)
export class ListCatBreedsHandler implements IQueryHandler<ListCatBreedsQuery> {
  private readonly CATS_API_TOKEN: string;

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

    this.CAT_BREEDS_ENDPOINT = `${this.configService.getOrThrow<string>(ENV.CATS_API_URL)}/breeds`;
  }

  async execute(): Promise<ICat['breed'][]> {
    const url = `${this.CAT_BREEDS_ENDPOINT}`;

    // Ping cache for cached data
    const cacheResult = await this.cacheProvider.get<CatBreedDTO[]>(url);

    if (cacheResult) {
      const breed = CatBreedDTO.array().parse(cacheResult);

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
