import { Query } from '@nestjs/cqrs';
import { ICharacter } from 'src/domain/entities/character.entity';

export class GetRandomCharacterQuery extends Query<ICharacter> {}
