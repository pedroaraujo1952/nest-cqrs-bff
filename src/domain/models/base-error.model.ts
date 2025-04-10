import { ErrorCode } from '../enums/error-codes.enum';

export class BaseError extends Error {
  public code: ErrorCode;
  public data: unknown;
}
