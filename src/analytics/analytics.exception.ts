import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
} from '@nestjs/common';

@Catch(BadRequestException)
export class AnalyticsExceptionFilter implements ExceptionFilter {
  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const exceptionResponse = exception.getResponse() as any;

    const validationErrors = Array.isArray(exceptionResponse.message)
      ? exceptionResponse.message
      : [exceptionResponse.message];

    const details = validationErrors.reduce((acc, msg) => {
      const parts = msg.split(': ');
      if (parts.length > 1) {
        acc[parts[0]] = parts.slice(1).join(': ');
      } else {
        acc['limit'] = msg;
      }
      return acc;
    }, {});

    response.status(exception.getStatus()).json({
      statusCode: exception.getStatus(),
      error: "Invalid analytics parameter" ,
      details,
    });
  }
}
