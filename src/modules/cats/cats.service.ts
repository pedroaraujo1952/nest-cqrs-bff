import { Inject, NotFoundException } from '@nestjs/common';
import {
  HttpProvider,
  HttpProviderToken,
} from 'src/domain/contracts/providers/http.contract';
import { ICat } from './dtos/cat.dto';
import { ConfigService } from '@nestjs/config';
import { ENV } from 'src/constants/env';

export class CatsService {
  private readonly CATS_API_URL: string;

  constructor(
    private readonly configService: ConfigService,

    @Inject(HttpProviderToken)
    private readonly httpProvider: HttpProvider,
  ) {
    this.CATS_API_URL = this.configService.getOrThrow<string>(ENV.CATS_API_URL);
  }

  async getRandom(): Promise<ICat[]> {
    const cats = await this.httpProvider.get<ICat[]>(
      `${this.CATS_API_URL}?limit=1`,
    );

    if (Array.isArray(cats) && !cats.length) {
      throw new NotFoundException('Cats not found');
    }

    return cats;
  }
}
