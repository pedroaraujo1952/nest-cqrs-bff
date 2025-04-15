import { Type } from 'class-transformer';
import { IsDefined, IsString, ValidateNested } from 'class-validator';

export class CatValidator {
  @IsString()
  id: string;

  @IsString()
  image: string;
}

export class CharacterValidator {
  @IsString()
  name: string;

  @IsString()
  image: string;

  @IsString()
  species: string;
}

export class FavoritePairValidator {
  @IsDefined()
  @ValidateNested()
  @Type(() => CharacterValidator)
  character: CharacterValidator;

  @IsDefined()
  @ValidateNested()
  @Type(() => CatValidator)
  cat: CatValidator;
}
