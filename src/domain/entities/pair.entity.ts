import { ICat } from './cat.entity';
import { ICharacter } from './character.entity';

export interface IPair {
  character: ICharacter;
  cat: ICat;
}
