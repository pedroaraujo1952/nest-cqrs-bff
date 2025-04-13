import { Query } from '@nestjs/cqrs';
import { IPaginate } from 'src/business/dtos/paginate.dto';
import { IPairDTO } from 'src/business/dtos/pair.dto';

export class GetPairsQuery extends Query<IPaginate<IPairDTO>> {
  constructor(
    public readonly limit?: number,
    public readonly page?: number,
  ) {
    super();
  }
}
