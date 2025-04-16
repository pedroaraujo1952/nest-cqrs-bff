import { Controller, Get } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ListCatBreedsQuery } from '../../queries/handlers/list-cat-breeds.handler';

@Controller({ version: '1', path: '/breeds' })
export class BreedController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('/')
  async listBreeds() {
    const breeds = await this.queryBus.execute(new ListCatBreedsQuery());

    return breeds;
  }
}
