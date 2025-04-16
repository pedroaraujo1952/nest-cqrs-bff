import { ErrorCode } from '../../../domain/enums/error-codes.enum';

export class BadRequestError extends Error {
  public code: ErrorCode.BAD_REQUEST;
  public data: unknown;

  constructor(data: unknown) {
    super(`Bad Request`);

    this.data = data;
  }
}
