import { HttpService } from '@nestjs/axios';
import { catchError, Observable, map } from 'rxjs';
import { HttpProvider } from 'src/domain/contracts/providers/http.contract';
import { AxiosError, AxiosResponse } from 'axios';
import { Inject, Logger } from '@nestjs/common';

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
    this.logger.error(error);

    // TODO: Handle HTTP Request errors
    throw new Error('aa');
  };
}
