import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { ErrorCode } from 'src/domain/enums/error-codes.enum';
import { BaseError } from 'src/domain/models/base-error.model';
import { ZodError } from 'zod';

interface IErrorResponse {
  statusCode: number;
  timestamp: string;
  code: string;
  path: string;
  message: unknown;
}

@Catch()
export class ExceptionsFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: BaseError, host: ArgumentsHost): void {
    const logger = new Logger(exception.code || ExceptionsFilter.name);

    logger.error(exception);

    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    let responseBody: IErrorResponse;
    let httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;

    try {
      // Handle Zod errors
      if (exception instanceof ZodError) {
        throw new BadRequestException(exception.errors);
      }

      // Handle business errors
      if (exception instanceof BaseError) {
        switch (exception.code) {
          case ErrorCode.BAD_REQUEST:
            throw new BadRequestException(exception.data);

          case ErrorCode.NETWORK_ERROR:
            throw new InternalServerErrorException('Network Error');

          case ErrorCode.PAIR_ALREADY_EXISTS:
            throw new BadRequestException('Pair already exists');

          case ErrorCode.CHARACTER_NOT_FOUND:
            throw new NotFoundException('Character not found');

          default:
            throw new InternalServerErrorException();
        }
      }

      throw exception as Error;
    } catch (error) {
      if (!(error instanceof HttpException)) {
        throw new InternalServerErrorException();
      }

      httpStatus =
        error instanceof HttpException
          ? error.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR;

      const { message } = error.getResponse() as any;

      responseBody = {
        statusCode: httpStatus,
        timestamp: new Date().toISOString(),
        code: exception.code,
        path: httpAdapter.getRequestUrl(ctx.getRequest()),
        message,
      };

      httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
    }
  }
}
