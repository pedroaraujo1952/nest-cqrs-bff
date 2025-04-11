import { Query } from '@nestjs/cqrs';
import { ICharacter } from 'src/domain/entities/character.entity';

export class SearchCharacterByNameQuery extends Query<ICharacter> {
  constructor(public readonly name: string) {
    super();
  }
}
