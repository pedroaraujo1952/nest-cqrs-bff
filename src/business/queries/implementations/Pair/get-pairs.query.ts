import { IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { GetPairsQuery } from '../../handlers/Pair/get-pairs.handler';
import { IPaginate } from 'src/business/dtos/paginate.dto';
import { IPairDTO } from 'src/business/dtos/pair.dto';
import { ListCatsQuery } from '../../handlers/Cat/list-cats.handler';
import { ListCharactersQuery } from '../../handlers/Character/list-characters.handler';

@QueryHandler(GetPairsQuery)
export class GetPairsHandler implements IQueryHandler<GetPairsQuery> {
  constructor(private readonly queryBus: QueryBus) {}

  async execute({ limit, page }: GetPairsQuery): Promise<IPaginate<IPairDTO>> {
    const [characters, cats] = await Promise.all([
      this.queryBus.execute(new ListCharactersQuery(limit, page)),
      this.queryBus.execute(new ListCatsQuery(limit)),
    ]);

    const minLength = Math.min(characters.length, cats.length);
    const compositionArray: IPairDTO[] = Array.from(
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
