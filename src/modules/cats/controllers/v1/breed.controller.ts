import { Controller, Get } from '@nestjs/common';
import { CatsService } from '../../services/cats.service';

@Controller({ version: '1', path: '/breeds' })
export class BreedController {
  constructor(private readonly catsService: CatsService) {}

  /**
   * Em aplicacoes maiores com logicas especificas para gato, raca e etc,
   *  eu separaria /v1/breeds em um controller especifico
   */
  @Get('/')
  async listBreeds() {
    const breeds = await this.catsService.listBreeds(); //search breads

    return breeds;
  }
}
