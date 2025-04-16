import { IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { GetPairsQuery } from '../handlers/get-pairs.handler';
import { IPaginate } from '../../../shared/dtos/paginate.dto';
import { IPair } from '../../../../domain/entities/pair.entity';
import { ListCharactersQuery } from '../../../../modules/rickandmorty/queries/handler/list-characters.handler';
import { ListCatsQuery } from '../../../../modules/cats/queries/handlers/list-cats.handler';

@QueryHandler(GetPairsQuery)
export class GetPairsHandler implements IQueryHandler<GetPairsQuery> {
  constructor(private readonly queryBus: QueryBus) {}

  async execute({ limit, page }: GetPairsQuery): Promise<IPaginate<IPair>> {
    const [characters, cats] = await Promise.all([
      this.queryBus.execute(new ListCharactersQuery(limit, page)),
      this.queryBus.execute(new ListCatsQuery(limit)),
    ]);

    const minLength = Math.min(characters.length, cats.length);
    const compositionArray: IPair[] = Array.from(
      { length: minLength },
      (_, i) => ({
        character: characters[i],
        cat: cats[i],
      }),
    );

    return {
      perPage: compositionArray.length,
      total: ListCharactersQuery.TOTAL_CHARACTERS_API,
      data: compositionArray,
    };
  }
}
