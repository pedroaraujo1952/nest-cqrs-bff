import { IPair } from '../../../domain/entities/pair.entity';
import { ErrorCode } from '../../../domain/enums/error-codes.enum';
import { BaseError } from '../../../domain/models/base-error.model';

export class PairAlreadyExistsError extends BaseError {
  public code = ErrorCode.PAIR_ALREADY_EXISTS;

  constructor({ character, cat }: IPair) {
    super(
      `Pair already exists characterName=${character.name} catId=${cat.id}`,
    );
  }
}
