import {
  IQueryHandler,
  QueryHandler,
  QueryHandlerNotFoundException,
} from '@nestjs/cqrs';
import { ICat } from '../../../../domain/entities/cat.entity';
import { SearchCatByBreedQuery } from '../handlers/search-cat-by-breed.handler';
import { ConfigService } from '@nestjs/config';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import {
  KeyValueStorageProvider,
  KeyValueStorageProviderToken,
} from '../../../../business/contracts/providers/key-value-storage.contract';
import { Inject } from '@nestjs/common';
import { ENV } from '../../../../constants/env';
import { CatDTO } from '../../../../modules/cats/dtos/cat.dto';
import { zodValidation } from '../../../../utils/zodValidation';
import { firstValueFrom } from 'rxjs';

@QueryHandler(SearchCatByBreedQuery)
export class SearchCatByBreedHandler
  implements IQueryHandler<SearchCatByBreedQuery>
{
  private readonly CATS_API_TOKEN: string;

  private readonly CATS_ENDPOINT: string;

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
  }

  async execute({ breed }: SearchCatByBreedQuery): Promise<ICat> {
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
      throw new QueryHandlerNotFoundException('Cat not found');
    }

    // * Um ponto de melhoria seria transformar atraves de uma classe de parsing
    return {
      id: cat.id,
      image: cat.url,
    };
  }
}
