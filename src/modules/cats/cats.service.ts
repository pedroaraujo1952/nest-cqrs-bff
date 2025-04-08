import { Inject } from '@nestjs/common';
import {
  HttpProvider,
  HttpProviderToken,
} from 'src/domain/contracts/providers/http.contract';

export class CatsService {
  constructor(
    @Inject(HttpProviderToken)
    private readonly httpProvider: HttpProvider,
  ) {}

  async getCats(): Promise<void> {}
}
