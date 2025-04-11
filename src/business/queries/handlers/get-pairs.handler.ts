import { Query } from '@nestjs/cqrs';
import { IPairDto } from 'src/business/dtos/pair.dto';

export class GetPairsQuery extends Query<IPairDto[]> {
  constructor(
    public readonly characterName?: string,
    public readonly catBreed?: string,
  ) {
    super();
  }
}
