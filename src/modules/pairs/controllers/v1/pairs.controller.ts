import { Controller, Get, ParseIntPipe, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { GetPairsQuery } from 'src/business/queries/Pair/handlers/get-pairs.handler';
import { GetSinglePairQuery } from 'src/business/queries/Pair/handlers/get-single-pair.handler';

@Controller({ version: '1', path: '/pairs' })
export class PairsControllerV1 {
  constructor(private readonly queryBus: QueryBus) {}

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
}
