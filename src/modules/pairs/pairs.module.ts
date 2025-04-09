import { Module } from '@nestjs/common';
import { CatsModule } from '../cats/cats.module';
import { PairsControllerV1 } from './v1/pairs.controller';

@Module({
  imports: [CatsModule],
  exports: [],
  controllers: [PairsControllerV1],
})
export class PairsModule {}
