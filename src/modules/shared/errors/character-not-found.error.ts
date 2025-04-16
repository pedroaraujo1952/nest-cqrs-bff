import { ErrorCode } from '../../../domain/enums/error-codes.enum';
import { BaseError } from '../../../domain/models/base-error.model';

export class CharacterNotFoundError extends BaseError {
  public code = ErrorCode.CHARACTER_NOT_FOUND;

  constructor(name: string) {
    super(`Character ${name} not found`);
  }
}
