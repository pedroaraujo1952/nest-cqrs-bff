import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ListCatsQuery } from '../handlers/list-cats.handler';
import { ICat } from '../../../../domain/entities/cat.entity';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { ConfigService } from '@nestjs/config';
import { ENV } from '../../../../constants/env';
import { zodValidation } from '../../../../utils/zodValidation';
import { CatDTO } from '../../../../modules/cats/dtos/cat.dto';
import { firstValueFrom } from 'rxjs';
import { Inject } from '@nestjs/common';

@QueryHandler(ListCatsQuery)
export class ListCatsHandler implements IQueryHandler<ListCatsQuery> {
  private readonly CATS_ENDPOINT: string;
  private readonly MIN_FETCHABLE_RESULTS = 10;

  constructor(
    @Inject(HttpProviderToken)
    private readonly httpProvider: HttpProvider,

    private readonly configService: ConfigService,
  ) {
    this.CATS_ENDPOINT = `${this.configService.getOrThrow<string>(ENV.CATS_API_URL)}/images/search`;
  }

  async execute({
    limit = this.MIN_FETCHABLE_RESULTS,
  }: ListCatsQuery): Promise<ICat[]> {
    const url = `${this.CATS_ENDPOINT}?limit=${limit}`;

    const data = (await this.httpProvider.get(url)).pipe(
      zodValidation(CatDTO.array()),
    );
    const cats = await firstValueFrom(data);

    return cats.map((cat): ICat => ({ id: cat.id, image: cat.url }));
  }
}
