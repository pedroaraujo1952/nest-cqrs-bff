import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ICat } from '../../../../domain/entities/cat.entity';
import { ListCatBreedsQuery } from '../handlers/list-cat-breeds.handler';
import { Inject } from '@nestjs/common';
import {
  HttpProvider,
  HttpProviderToken,
} from '../../../../business/contracts/providers/http.contract';
import { ConfigService } from '@nestjs/config';
import { ENV } from '../../../../constants/env';
import { CatBreedDTO } from '../../../../modules/cats/dtos/cat.dto';
import { zodValidation } from '../../../../utils/zodValidation';
import { firstValueFrom } from 'rxjs';

@QueryHandler(ListCatBreedsQuery)
export class ListCatBreedsHandler implements IQueryHandler<ListCatBreedsQuery> {
  private readonly CATS_API_TOKEN: string;

  private readonly CAT_BREEDS_ENDPOINT: string;

  constructor(
    private readonly configService: ConfigService,

    @Inject(HttpProviderToken)
    private readonly httpProvider: HttpProvider,
  ) {
    this.CATS_API_TOKEN = this.configService.getOrThrow<string>(
      ENV.CATS_API_TOKEN,
    );

    this.CAT_BREEDS_ENDPOINT = `${this.configService.getOrThrow<string>(ENV.CATS_API_URL)}/breeds`;
  }

  async execute(): Promise<ICat['breed'][]> {
    const url = `${this.CAT_BREEDS_ENDPOINT}`;

    const result = (
      await this.httpProvider.get(url, { 'x-api-key': this.CATS_API_TOKEN })
    ).pipe(zodValidation(CatBreedDTO.array()));

    const breeds = await firstValueFrom(result);

    return breeds;
  }
}
