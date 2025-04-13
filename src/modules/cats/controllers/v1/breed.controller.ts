import { Controller, Get } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ListCatBreedsQuery } from 'src/business/queries/handlers/Cat/list-cat-breeds.handler';

@Controller({ version: '1', path: '/breeds' })
export class BreedController {
  constructor(private readonly queryBus: QueryBus) {}

  /**
   * Em aplicacoes maiores com logicas especificas para gato, raca e etc,
   *  eu separaria /v1/breeds em um controller especifico
   */
  @Get('/')
  async listBreeds() {
    const breeds = await this.queryBus.execute(new ListCatBreedsQuery());

    return breeds;
  }
}
