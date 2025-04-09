import { Module } from '@nestjs/common';
import { HttpModule } from '../providers/http/http.module';
import { PairsModule } from 'src/modules/pairs/pairs.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    // Global Modules
    HttpModule,
    ConfigModule.forRoot({ isGlobal: true }),

    PairsModule,
  ],
})
export class AppModule {}
