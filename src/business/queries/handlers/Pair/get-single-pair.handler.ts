import { Query } from '@nestjs/cqrs';
import { IPairDTO } from 'src/business/dtos/pair.dto';

export class GetSinglePairQuery extends Query<IPairDTO> {
  constructor(
    public readonly characterName?: string,
    public readonly catBreed?: string,
  ) {
    super();
  }
}
