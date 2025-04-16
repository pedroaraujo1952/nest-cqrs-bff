import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { FavoritePairCommand } from '../handlers/favorite-pair.handler';
import { Inject } from '@nestjs/common';
import {
  FavoritePairsRepository,
  FavoritePairsRepositoryToken,
} from '../../../shared/contracts/repositories/pairs.repository';
import { PairAlreadyExistsError } from '../../../shared/errors/pair-already-exists.error';
import { CharacterNotFoundError } from '../../../shared/errors/character-not-found.error';
import { NetworkError } from '../../../shared/errors/network.error';
import { SearchCharacterByNameQuery } from '../../../../modules/rickandmorty/queries/handler/search-character-by-name.handler';

@CommandHandler(FavoritePairCommand)
export class FavoritePairHandler
  implements ICommandHandler<FavoritePairCommand>
{
  constructor(
    @Inject(FavoritePairsRepositoryToken)
    private readonly favoritePairsRepository: FavoritePairsRepository,

    private readonly queryBus: QueryBus,
  ) {}

  async execute({ pair }: FavoritePairCommand): Promise<void> {
    const { name: characterName } = pair.character;
    const { id: catId } = pair.cat;

    // Validate if character exists
    try {
      await this.queryBus.execute(
        new SearchCharacterByNameQuery(characterName),
      );
    } catch (error) {
      if (error instanceof NetworkError) {
        throw new CharacterNotFoundError(characterName);
      }

      throw error;
    }

    // Validate if pair already exists
    const { total } = await this.favoritePairsRepository.list({
      catId,
      characterName,
    });

    if (total > 0) {
      throw new PairAlreadyExistsError(pair);
    }

    await this.favoritePairsRepository.create({
      character: pair.character,
      cat: pair.cat,
    });
  }
}
