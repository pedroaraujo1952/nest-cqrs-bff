import { Query } from '@nestjs/cqrs';
import { ICat } from 'src/domain/entities/cat.entity';

export class ListCatsQuery extends Query<ICat[]> {
  constructor(public readonly limit?: number) {
    super();
  }
}
