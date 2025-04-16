import { Query } from '@nestjs/cqrs';
import { IPaginate } from 'src/modules/shared/dtos/paginate.dto';
import { IPair } from 'src/domain/entities/pair.entity';

export class ListFavoritePairsQuery extends Query<IPaginate<IPair>> {
  constructor(
    public readonly limit?: number,
    public readonly page?: number,
  ) {
    super();
  }
}
