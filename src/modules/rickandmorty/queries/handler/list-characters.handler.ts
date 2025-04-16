import { Query } from '@nestjs/cqrs';
import { ICharacter } from 'src/domain/entities/character.entity';

export class ListCharactersQuery extends Query<ICharacter[]> {
  public static readonly TOTAL_CHARACTERS_API = 826;

  constructor(
    public readonly limit?: number,
    public readonly page?: number,
  ) {
    super();
  }
}
