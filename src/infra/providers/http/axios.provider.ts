import { HttpService } from '@nestjs/axios';
import { catchError, firstValueFrom } from 'rxjs';
import { HttpProvider } from 'src/domain/contracts/providers/http.contract';
import { AxiosError } from 'axios';
import { Inject, Logger } from '@nestjs/common';

export class AxiosProvider implements HttpProvider {
  private readonly logger = new Logger(AxiosProvider.name);

  constructor(
    @Inject(HttpService)
    private readonly httpService: HttpService,
  ) {}

  async get<T>(url: string, headers?: Record<string, string>): Promise<T> {
    const { data } = await firstValueFrom(
      this.httpService
        .get<T>(url, {
          headers,
        })
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error);

            throw new Error('aa');
          }),
        ),
    );

    return data;
  }
}
