import { ErrorCode } from 'src/domain/enums/error-codes.enum';
import { BaseError } from 'src/domain/models/base-error.model';

export class NetworkError extends BaseError {
  public code = ErrorCode.NETWORK_ERROR;

  constructor(url?: string) {
    super(`Network Error ${url && 'url=' + url}`);
  }
}
