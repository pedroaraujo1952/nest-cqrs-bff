import { Query } from '@nestjs/cqrs';
import { IPair } from 'src/domain/entities/pair.entity';

export class GetSinglePairQuery extends Query<IPair> {
  constructor(
    public readonly characterName?: string,
    public readonly catBreed?: string,
  ) {
    super();
  }
}
