import { Module } from '@nestjs/common';
import { CatsService } from './services/cats.service';
import { BreedController } from './controllers/v1/breed.controller';
import { KeyValueStorageModule } from 'src/infra/providers/KeyValueStorage/key-value-storage.module';

@Module({
  imports: [KeyValueStorageModule],
  controllers: [BreedController],
  providers: [CatsService],
  exports: [CatsService],
})
export class CatsModule {}
