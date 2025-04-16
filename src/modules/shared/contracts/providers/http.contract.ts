import { Observable } from 'rxjs';

export abstract class HttpProvider {
  abstract get<T>(
    url: string,
    headers?: Record<string, string>,
  ): Promise<Observable<T>>;

  // abstract post<T>(
  //   url: string,
  //   body: unknown,
  //   headers?: Record<string, string>,
  // ): Promise<T>;
}

export const HttpProviderToken = Symbol.for('HttpProvider');
