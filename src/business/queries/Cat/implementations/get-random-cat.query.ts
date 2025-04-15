import {
  IQueryHandler,
  QueryHandler,
  QueryHandlerNotFoundException,
} from '@nestjs/cqrs';
import { ICat } from '../../../../domain/entities/cat.entity';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ENV } from '../../../../constants/env';
import { zodValidation } from '../../../../utils/zodValidation';
import { CatDTO } from '../../../../modules/cats/dtos/cat.dto';
import { firstValueFrom } from 'rxjs';
import { GetRandomCatQuery } from '../handlers/get-random-cat.handler';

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
    const result = (
      await this.httpProvider.get(`${this.CATS_ENDPOINT}?limit=1`, {
        'x-api-key': this.CATS_API_TOKEN,
      })
    ).pipe(zodValidation(CatDTO.array()));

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
