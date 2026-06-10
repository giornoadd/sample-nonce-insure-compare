import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import type { Request } from 'express';
import { SessionService } from '../../session/session.service';

@Injectable()
export class NonceGuard implements CanActivate {
  private readonly logger = new Logger(NonceGuard.name);

  constructor(private readonly sessionService: SessionService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    // Session ID is strictly cookie-bound (no body fallback)
    const sessionId = request.cookies?.['session_id'];
    const nonce = request.body?.nonce;

    this.logger.log(
      `Validating & consuming nonce — Session: ${sessionId || 'MISSING'} | Nonce: ${nonce || 'MISSING'}`,
    );

    if (!sessionId) {
      throw new ForbiddenException({
        success: false,
        error: 'Missing session_id cookie',
        code: 'MISSING_SESSION',
      });
    }

    if (!nonce) {
      throw new ForbiddenException({
        success: false,
        error: 'Missing nonce in request body',
        code: 'MISSING_NONCE',
      });
    }

    const result = this.sessionService.validateAndConsume(sessionId, nonce);

    if (!result.valid) {
      this.logger.warn(`Nonce verification failed: ${result.reason}`);
      throw new ForbiddenException({
        success: false,
        error: result.reason,
        code: 'INVALID_NONCE',
      });
    }

    // Attach rotated nonce to the request object for Interceptor/Exception Filter retrieval
    if (result.newNonce) {
      (request as any)['nonceRotation'] = {
        consumedNonce: nonce,
        newNonce: result.newNonce.nonce,
        newExpiresAt: result.newNonce.expiresAt.toISOString(),
      };
    }

    this.logger.log(`Nonce validated and consumed successfully for session ${sessionId}`);
    return true;
  }
}
