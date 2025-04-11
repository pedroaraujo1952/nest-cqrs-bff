import { Module } from '@nestjs/common';
import { PairsControllerV1 } from './controllers/v1/pairs.controller';

@Module({
  controllers: [PairsControllerV1],
})
export class PairsModule {}
