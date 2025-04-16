import { ICat } from 'src/domain/entities/cat.entity';
import { ICharacter } from 'src/domain/entities/character.entity';

export interface IFavoritePairDTO {
  character: ICharacter;
  cat: ICat;
}

export interface IListFavoritePairsDTO {
  catId?: ICat['id'];
  characterName?: ICharacter['name'];
  limit?: number;
  offset?: number;
}
