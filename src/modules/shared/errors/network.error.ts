import { ErrorCode } from '../../../domain/enums/error-codes.enum';
import { BaseError } from '../../../domain/models/base-error.model';

export class NetworkError extends BaseError {
  public code = ErrorCode.NETWORK_ERROR;

  constructor(url?: string) {
    super(`Network Error ${url && 'url=' + url}`);
  }
}
