import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type { Request } from 'express';

@Injectable()
export class NonceRotationInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();

    return next.handle().pipe(
      map((data) => {
        const rotation = (request as any)['nonceRotation'];
        if (rotation && data && typeof data === 'object') {
          return {
            ...data,
            nonce: {
              consumed: true,
              newNonce: rotation.newNonce,
              newExpiresAt: rotation.newExpiresAt,
            },
          };
        }
        return data;
      }),
    );
  }
}
