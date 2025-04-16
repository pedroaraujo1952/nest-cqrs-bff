import { LoggerService } from '@nestjs/common';

import {
  utilities as nestWinstonModuleUtilities,
  WinstonModule,
} from 'nest-winston';
import * as winston from 'winston';

export class Logger {
  private transports: winston.transport[] = [];

  constructor() {
    this.getTransports();
  }

  private getTransports(): void {
    // Console logs
    this.transports.push(
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.ms(),
          nestWinstonModuleUtilities.format.nestLike('@mottu/bff', {
            prettyPrint: true,
            colors: true,
          }),
        ),
      }),
    );
  }

  public createLogger(): LoggerService {
    return WinstonModule.createLogger({
      transports: [...this.transports],
    });
  }
}
