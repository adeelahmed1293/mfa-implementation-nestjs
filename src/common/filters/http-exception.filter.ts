import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const errorResponse =
      typeof exceptionResponse === 'object' ? exceptionResponse : {};

    this.logger.error(
      `[${status}] ${exception.message}`,
      exception.stack,
    );

    return {
      statusCode: status,
      message: exception.message,
      code: 'ERROR',
      ...(typeof exceptionResponse === 'object' && exceptionResponse),
    };
  }
}