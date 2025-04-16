import { Module } from '@nestjs/common';
import { BreedController } from './controllers/v1/breed.controller';
import { GetRandomCatHandler } from './queries/implementations/get-random-cat.query';
import { SearchCatByBreedHandler } from './queries/implementations/search-cat-by-breed.query';
import { ListCatBreedsHandler } from './queries/implementations/list-cat-breeds.query';
import { ListCatsHandler } from './queries/implementations/list-cats.query';
import { HttpModule } from '../shared/infra/providers/http/http.module';

@Module({
  imports: [HttpModule],
  controllers: [BreedController],
  providers: [
    GetRandomCatHandler,
    SearchCatByBreedHandler,
    ListCatBreedsHandler,
    ListCatsHandler,
  ],
})
export class CatsModule {}
