import { ICat } from 'src/domain/entities/cat.entity';
import { ICharacter } from 'src/domain/entities/character.entity';

export interface IPairDto {
  character: ICharacter;
  cat: ICat;
}
