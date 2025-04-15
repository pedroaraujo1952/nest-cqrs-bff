import { IPair } from 'src/domain/entities/pair.entity';
import { ErrorCode } from 'src/domain/enums/error-codes.enum';
import { BaseError } from 'src/domain/models/base-error.model';

export class PairAlreadyExistsError extends BaseError {
  public code = ErrorCode.PAIR_ALREADY_EXISTS;

  constructor({ character, cat }: IPair) {
    super(
      `Pair already exists characterName=${character.name} catId=${cat.id}`,
    );
  }
}
