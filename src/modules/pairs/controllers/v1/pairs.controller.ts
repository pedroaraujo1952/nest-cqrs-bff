import { Controller, Get, Query } from '@nestjs/common';
import { PairsComposer } from '../../composers/pairs.composer';

@Controller({ version: '1', path: '/pairs' })
export class PairsControllerV1 {
  constructor(private readonly pairComposer: PairsComposer) {}

  @Get('/')
  async pair() {
    return await this.pairComposer.pair();
  }

  @Get('/search')
  async search(
    @Query('characterName') characterName: string,
    @Query('catBreed') catBreed: string,
  ) {
    return await this.pairComposer.search({ characterName, catBreed });
  }
}
