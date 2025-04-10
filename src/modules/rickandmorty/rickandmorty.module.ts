import { Module } from '@nestjs/common';
import { RickAndMortyService } from './services/rickandmorty.service';
import { KeyValueStorageModule } from 'src/infra/providers/KeyValueStorage/key-value-storage.module';

@Module({
  imports: [KeyValueStorageModule],
  providers: [RickAndMortyService],
  exports: [RickAndMortyService],
})
export class RickAndMortyModule {}
