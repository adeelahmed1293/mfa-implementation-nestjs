import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import { GqlArgumentsHost } from '@nestjs/graphql';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const gqlHost = GqlArgumentsHost.create(host);
    const graphqlContext = gqlHost.getContext();

    this.logger.error(
      `[${exception.getStatus()}] ${exception.message}`,
      exception.stack,
    );

    if (graphqlContext?.req) {
      // Let GraphQL format the error in its own shape so scalar
      // serialization (e.g. Boolean fields) never receives an object.
      throw exception;
    }

    const exceptionResponse = exception.getResponse();
    return {
      statusCode: exception.getStatus(),
      message: exception.message,
      code: 'ERROR',
      ...(typeof exceptionResponse === 'object' && exceptionResponse),
    };
  }
}