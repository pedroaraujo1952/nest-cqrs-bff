import { Knex } from 'knex';
import { InjectConnection } from 'nest-knexjs';
import { FavoritePairsRepository } from 'src/modules/shared/contracts/repositories/pairs.repository';
import {
  IFavoritePairDTO,
  IListFavoritePairsDTO,
} from 'src/modules/shared/dtos/favorite-pair.dto';
import { IFindAndCount } from 'src/modules/shared/dtos/paginate.dto';
import { IPair } from 'src/domain/entities/pair.entity';

import { v4 } from 'uuid';

export class KnexFavoritePairsRepository implements FavoritePairsRepository {
  constructor(@InjectConnection() private readonly knex: Knex) {}

  async create({ character, cat }: IFavoritePairDTO): Promise<IPair> {
    const data = await this.knex.table('favorite_pairs').insert({
      id: v4(),
      characterName: character.name,
      characterImage: character.image,
      characterSpecies: character.species,
      catId: cat.id,
      catImage: cat.image,
    });

    return this.parseRaw(data);
  }

  async list({
    catId,
    characterName,
    limit,
    offset,
  }: IListFavoritePairsDTO): Promise<IFindAndCount<IPair>> {
    let model = this.knex.table('favorite_pairs');

    if (catId) {
      model = model.where('catId', catId);
    }

    if (characterName) {
      model = model.where('characterName', characterName);
    }

    const total = await model.clone().count();

    if (limit) {
      model = model.limit(limit);
    }

    if (offset) {
      model = model.offset(offset);
    }

    const data = await model.clone().select();

    return {
      total: total[0]['count(*)'],
      data: data.map((dbData) => this.parseRaw(dbData)),
    };
  }

  private parseRaw(raw: any): IPair {
    return {
      character: {
        name: raw.characterName,
        image: raw.characterImage,
        species: raw.characterSpecies,
      },
      cat: {
        id: raw.catId,
        image: raw.catImage,
      },
    };
  }
}
