import { Module } from '@nestjs/common';
import { BreedController } from './controllers/v1/breed.controller';

@Module({
  controllers: [BreedController],
})
export class CatsModule {}
