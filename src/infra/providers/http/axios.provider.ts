import { HttpService } from '@nestjs/axios';
import { catchError, Observable, map } from 'rxjs';
import { AxiosError, AxiosResponse } from 'axios';
import { Inject, Logger } from '@nestjs/common';
import { HttpProvider } from '../../../business/contracts/providers/http.contract';
import { NetworkError } from 'src/business/errors/network.error';

export class AxiosProvider implements HttpProvider {
  private readonly logger = new Logger(AxiosProvider.name);

  constructor(
    @Inject(HttpService)
    private readonly httpService: HttpService,
  ) {}

  public get<T>(url: string, headers?: Record<string, string>): Observable<T> {
    return this.httpService
      .get<T>(url, { headers })
      .pipe(map((axiosResponse: AxiosResponse<T>) => axiosResponse.data))
      .pipe(catchError(this.handleError));
  }

  private handleError = (error: AxiosError) => {
    if (error instanceof AxiosError) {
      const { url } = error.config!;
      throw new NetworkError(url);
    }

    throw new NetworkError();
  };
}
