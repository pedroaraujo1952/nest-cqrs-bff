import {
  IQueryHandler,
  QueryHandler,
  QueryHandlerNotFoundException,
} from '@nestjs/cqrs';
import { ICat } from 'src/domain/entities/cat.entity';
import { GetRandomCatQuery } from '../../handlers/Cat/get-random-cat.handler';
import {
  HttpProvider,
  HttpProviderToken,
} from 'src/business/contracts/providers/http.contract';
import { Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ENV } from 'src/constants/env';
import { zodValidation } from 'src/utils/zodValidation';
import { CatDTO } from 'src/modules/cats/dtos/cat.dto';
import { firstValueFrom } from 'rxjs';

@QueryHandler(GetRandomCatQuery)
export class GetRandomCatHandler implements IQueryHandler<GetRandomCatQuery> {
  private readonly CATS_API_TOKEN: string;

  private readonly CATS_ENDPOINT: string;

  constructor(
    private readonly configService: ConfigService,

    @Inject(HttpProviderToken)
    private readonly httpProvider: HttpProvider,
  ) {
    this.CATS_API_TOKEN = this.configService.getOrThrow<string>(
      ENV.CATS_API_TOKEN,
    );

    // * Talvez dependendo, separar em 2 envs diferentes
    this.CATS_ENDPOINT = `${this.configService.getOrThrow<string>(ENV.CATS_API_URL)}/images/search`;
  }

  async execute(): Promise<ICat> {
    const result = this.httpProvider
      .get(`${this.CATS_ENDPOINT}?limit=1`, {
        'x-api-key': this.CATS_API_TOKEN,
      })
      .pipe(zodValidation(CatDTO.array()));

    const [cat] = await firstValueFrom(result);

    if (!cat) {
      throw new QueryHandlerNotFoundException('Cat not found');
    }

    return {
      id: cat.id,
      image: cat.url,
    };
  }
}
