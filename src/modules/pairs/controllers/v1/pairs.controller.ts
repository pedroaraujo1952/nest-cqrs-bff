import {
  Body,
  Controller,
  Get,
  HttpCode,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { GetPairsQuery } from 'src/business/queries/Pair/handlers/get-pairs.handler';
import { GetSinglePairQuery } from 'src/business/queries/Pair/handlers/get-single-pair.handler';
import { FavoritePairValidator } from './validators/favorite-pair.validator';
import { FavoritePairCommand } from 'src/business/commands/Pairs/handlers/favorite-pair.handler';
import { ListFavoritePairsQuery } from 'src/business/queries/Pair/handlers/list-favorite-pairs.handler';

@Controller({ version: '1', path: '/pairs' })
export class PairsControllerV1 {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @Get('/')
  async pair(
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
  ) {
    return await this.queryBus.execute(new GetPairsQuery(limit, page));
  }

  @Get('/search')
  async search(
    @Query('characterName') characterName: string,
    @Query('catBreed') catBreed: string,
  ) {
    const data = await this.queryBus.execute(
      new GetSinglePairQuery(characterName, catBreed),
    );

    return data;
  }

  @Post('/favorite')
  @HttpCode(201)
  async favorite(@Body() data: FavoritePairValidator) {
    await this.commandBus.execute(new FavoritePairCommand(data));
  }

  @Get('/favorites')
  async listFavorites(
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
  ) {
    return await this.queryBus.execute(new ListFavoritePairsQuery(limit, page));
  }
}
