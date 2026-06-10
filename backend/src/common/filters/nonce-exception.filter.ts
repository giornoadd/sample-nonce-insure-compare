import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch(HttpException)
export class NonceExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    let errorData: any = {};
    if (typeof exceptionResponse === 'string') {
      errorData = { error: exceptionResponse };
    } else if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null
    ) {
      errorData = exceptionResponse;
    }

    // Ensure success is false if not already set
    if (errorData.success === undefined) {
      errorData.success = false;
    }

    const rotation = (request as any)['nonceRotation'];
    if (rotation) {
      errorData.nonce = {
        consumed: true,
        newNonce: rotation.newNonce,
        newExpiresAt: rotation.newExpiresAt,
      };
    }

    response.status(status).json(errorData);
  }
}
