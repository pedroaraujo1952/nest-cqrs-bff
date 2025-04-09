import { Controller, Get } from '@nestjs/common';
import { CatsService } from 'src/modules/cats/cats.service';
import { RickAndMortyService } from 'src/modules/rickandmorty/rickandmorty.service';

@Controller({ version: '1', path: '/pairs' })
export class PairsControllerV1 {
  constructor(
    private readonly catsService: CatsService,
    private readonly rickAndMortyService: RickAndMortyService,
  ) {}

  @Get('/')
  async pair() {
    const [cat, character] = await Promise.all([
      this.catsService.getRandom(),
      this.rickAndMortyService.getRandom(),
    ]);

    return { character, cat };
  }
}
