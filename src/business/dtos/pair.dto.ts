import { ICat } from 'src/domain/entities/cat.entity';
import { ICharacter } from 'src/domain/entities/character.entity';

export interface IPairDTO {
  character: ICharacter;
  cat: ICat;
}
