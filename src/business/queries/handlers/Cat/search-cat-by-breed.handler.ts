import { Query } from '@nestjs/cqrs';
import { ICat } from 'src/domain/entities/cat.entity';

export class SearchCatByBreedQuery extends Query<ICat> {
  constructor(public readonly breed: string) {
    super();
  }
}
