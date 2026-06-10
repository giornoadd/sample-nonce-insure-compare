import { Injectable } from '@nestjs/common';
import { SessionStore, SessionData, NonceData } from './session.store';

export interface SessionInitResponse {
  sessionId: string;
  nonce: string;
  expiresAt: string;
  ttlSeconds: number;
}

@Injectable()
export class SessionService {
  constructor(private readonly sessionStore: SessionStore) {}

  /**
   * Get an existing session or create a new one, then generate a fresh nonce for it.
   */
  getOrCreateSessionAndGenerateNonce(sessionId?: string): SessionInitResponse {
    const session = this.sessionStore.getOrCreateSession(sessionId);
    const nonceData = this.sessionStore.generateNonce(session.sessionId);
    const ttlSeconds = Math.max(
      0,
      Math.floor((nonceData.expiresAt.getTime() - Date.now()) / 1000),
    );

    return {
      sessionId: session.sessionId,
      nonce: nonceData.nonce,
      expiresAt: nonceData.expiresAt.toISOString(),
      ttlSeconds,
    };
  }

  /**
   * Validate and consume a nonce, and return a fresh rotated nonce.
   */
  validateAndConsume(
    sessionId: string,
    nonce: string,
  ): { valid: boolean; reason?: string; newNonce?: NonceData } {
    return this.sessionStore.validateAndConsume(sessionId, nonce);
  }

  /**
   * Get session info (for debugging)
   */
  getSessionInfo(sessionId: string): SessionData | undefined {
    return this.sessionStore.getSession(sessionId);
  }

  /**
   * Get all sessions (for debugging)
   */
  getAllSessions(): SessionData[] {
    return this.sessionStore.getAllSessions();
  }
}
