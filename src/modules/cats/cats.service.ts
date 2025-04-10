import { Inject, NotFoundException } from '@nestjs/common';
import {
  HttpProvider,
  HttpProviderToken,
} from 'src/domain/contracts/providers/http.contract';
import { CatDTO } from './dtos/cat.dto';
import { ConfigService } from '@nestjs/config';
import { ENV } from 'src/constants/env';
import { firstValueFrom } from 'rxjs';
import { zodValidation } from 'src/utils/zodValidation';
import { ICat } from 'src/domain/entities/cat.entity';

export class CatsService {
  private readonly CATS_API_URL: string;

  constructor(
    private readonly configService: ConfigService,

    @Inject(HttpProviderToken)
    private readonly httpProvider: HttpProvider,
  ) {
    this.CATS_API_URL = this.configService.getOrThrow<string>(ENV.CATS_API_URL);
  }

  async getRandom(): Promise<ICat> {
    const result = this.httpProvider
      .get(`${this.CATS_API_URL}?limit=1`, {
        'x-api-key': this.configService.getOrThrow(ENV.CATS_API_TOKEN),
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
      .get(`${this.CATS_API_URL}?breed_ids=${breed}&limit=1`, {
        'x-api-key': this.configService.getOrThrow(ENV.CATS_API_TOKEN),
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
}
