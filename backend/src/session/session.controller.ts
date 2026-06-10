import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { SessionService } from './session.service';

@Controller('api/session')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  /**
   * Initialize or reuse an existing session and get a fresh nonce.
   * Sets session_id as HttpOnly cookie and returns nonce info in the body.
   */
  @Get('init')
  initSession(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const existingSessionId = req.cookies?.['session_id'];
    const session = this.sessionService.getOrCreateSessionAndGenerateNonce(existingSessionId);

    // Set/extend session_id HttpOnly cookie
    res.cookie('session_id', session.sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 60 * 1000, // 30 minutes
    });

    return {
      success: true,
      data: {
        sessionId: session.sessionId,
        nonce: session.nonce,
        expiresAt: session.expiresAt,
        ttlSeconds: session.ttlSeconds,
      },
    };
  }

  /**
   * Debug endpoint: Get all active sessions and their nonce pools
   */
  @Get('debug')
  debugSessions() {
    const sessions = this.sessionService.getAllSessions();
    return {
      success: true,
      count: sessions.length,
      sessions: sessions.map((s) => ({
        sessionId: s.sessionId,
        nonces: s.nonces.map((n) => ({
          nonce: n.nonce,
          expiresAt: n.expiresAt.toISOString(),
          isExpired: new Date() > n.expiresAt,
         })),
      })),
    };
  }
}
