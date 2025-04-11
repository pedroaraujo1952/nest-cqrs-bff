import { Controller, Get, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { GetPairsQuery } from 'src/business/queries/handlers/get-pairs.handler';

@Controller({ version: '1', path: '/pairs' })
export class PairsControllerV1 {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('/')
  async pair() {
    return await this.queryBus.execute(new GetPairsQuery());
  }

  @Get('/search')
  async search(
    @Query('characterName') characterName: string,
    @Query('catBreed') catBreed: string,
  ) {
    const [data] = await this.queryBus.execute(
      new GetPairsQuery(characterName, catBreed),
    );

    return data;
  }
}
