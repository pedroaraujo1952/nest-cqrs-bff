import {
  IFavoritePairDTO,
  IListFavoritePairsDTO,
} from 'src/modules/shared/dtos/favorite-pair.dto';
import { IFindAndCount } from 'src/modules/shared/dtos/paginate.dto';
import { IPair } from 'src/domain/entities/pair.entity';

export abstract class FavoritePairsRepository {
  abstract create(data: IFavoritePairDTO): Promise<IPair>;
  abstract list(query?: IListFavoritePairsDTO): Promise<IFindAndCount<IPair>>;
}

export const FavoritePairsRepositoryToken = Symbol.for(
  'FavoritePairsRepository',
);
