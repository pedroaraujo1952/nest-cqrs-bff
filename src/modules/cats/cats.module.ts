import { Module } from '@nestjs/common';
import { CatsService } from './services/cats.service';
import { BreedController } from './controllers/v1/breed.controller';

@Module({
  controllers: [BreedController],
  providers: [CatsService],
  exports: [CatsService],
})
export class CatsModule {}
