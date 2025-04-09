import { Controller, Get } from '@nestjs/common';
import { CatsService } from 'src/modules/cats/cats.service';

@Controller({ version: '1', path: '/pairs' })
export class PairsControllerV1 {
  constructor(private readonly catsService: CatsService) {}

  @Get('/')
  async pair() {
    const [cat] = await Promise.all([this.catsService.getRandom()]);

    return cat;
  }
}
