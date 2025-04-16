import { HttpService } from '@nestjs/axios';
import { catchError, Observable, map, tap } from 'rxjs';
import { AxiosError, AxiosResponse } from 'axios';
import { Inject, Logger } from '@nestjs/common';
import { NetworkError } from 'src/modules/shared/errors/network.error';
import {
  KeyValueStorageProvider,
  KeyValueStorageProviderToken,
} from 'src/modules/shared/contracts/providers/key-value-storage.contract';
import { HttpProvider } from 'src/modules/shared/contracts/providers/http.contract';

export class AxiosProvider implements HttpProvider {
  private readonly logger = new Logger(AxiosProvider.name);

  constructor(
    @Inject(HttpService)
    private readonly httpService: HttpService,

    @Inject(KeyValueStorageProviderToken)
    private readonly cacheProvider: KeyValueStorageProvider,
  ) {}

  public async get<T>(
    url: string,
    headers?: Record<string, string>,
  ): Promise<Observable<T>> {
    const cachedResponse = await this.cacheProvider.get<T>(url);

    if (cachedResponse) {
      return new Observable((observer) => {
        observer.next(cachedResponse);
        observer.complete();
      });
    }

    return this.httpService
      .get<T>(url, { headers })
      .pipe(map((axiosResponse: AxiosResponse<T>) => axiosResponse.data))
      .pipe(catchError(this.handleError))
      .pipe(
        tap((response) => {
          this.cacheProvider.set(url, response);
        }),
      );
  }

  private handleError = (error: AxiosError) => {
    if (error instanceof AxiosError) {
      const { url } = error.config!;
      throw new NetworkError(url);
    }

    throw new NetworkError();
  };
}
