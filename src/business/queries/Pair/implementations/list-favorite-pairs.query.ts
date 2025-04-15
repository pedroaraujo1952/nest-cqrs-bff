import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ListFavoritePairsQuery } from '../handlers/list-favorite-pairs.handler';
import { IPair } from '../../../../domain/entities/pair.entity';
import { Inject } from '@nestjs/common';
import {
  FavoritePairsRepository,
  FavoritePairsRepositoryToken,
} from '../../../../business/contracts/repositories/pairs.repository';
import { IPaginate } from '../../../../business/dtos/paginate.dto';

@QueryHandler(ListFavoritePairsQuery)
export class ListFavoritePairsHandler
  implements IQueryHandler<ListFavoritePairsQuery>
{
  constructor(
    @Inject(FavoritePairsRepositoryToken)
    private readonly favoritePairsRepository: FavoritePairsRepository,
  ) {}

  async execute({
    limit,
    page = 1,
  }: ListFavoritePairsQuery): Promise<IPaginate<IPair>> {
    const offset = limit ? (page - 1) * limit : undefined;

    const { data, total } = await this.favoritePairsRepository.list({
      limit,
      offset,
    });

    return {
      total,
      perPage: limit || data.length,
      data,
    };
  }
}
