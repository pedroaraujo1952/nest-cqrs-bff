import { Command } from '@nestjs/cqrs';
import { IPair } from 'src/domain/entities/pair.entity';

export class FavoritePairCommand extends Command<void> {
  constructor(public readonly pair: IPair) {
    super();
  }
}
