import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

export interface NonceData {
  nonce: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface SessionData {
  sessionId: string;
  nonces: NonceData[];
}

@Injectable()
export class SessionStore {
  private readonly logger = new Logger(SessionStore.name);
  private readonly store = new Map<string, SessionData>();
  private readonly NONCE_TTL_MS = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_POOL_SIZE = 5;
  private cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Auto-cleanup expired sessions every 60 seconds
    this.cleanupInterval = setInterval(() => this.cleanup(), 60_000);
  }

  /**
   * Get or create a session. If a sessionId is provided and exists, it will be returned.
   */
  getOrCreateSession(sessionId?: string): SessionData {
    if (sessionId) {
      const existing = this.store.get(sessionId);
      if (existing) {
        return existing;
      }
    }
    const newSessionId = sessionId || uuidv4();
    const session: SessionData = {
      sessionId: newSessionId,
      nonces: [],
    };
    this.store.set(newSessionId, session);
    this.logger.log(`Session created: ${newSessionId}`);
    return session;
  }

  /**
   * Generate and add a fresh nonce to the session's pool
   */
  generateNonce(sessionId: string): NonceData {
    const session = this.getOrCreateSession(sessionId);
    const nonce = uuidv4();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.NONCE_TTL_MS);

    const nonceData: NonceData = {
      nonce,
      createdAt: now,
      expiresAt,
    };

    session.nonces.push(nonceData);

    // Enforce FIFO limit on the nonce pool size
    if (session.nonces.length > this.MAX_POOL_SIZE) {
      const evicted = session.nonces.shift();
      this.logger.log(
        `Evicted oldest nonce for session ${sessionId}: ${evicted?.nonce} (Max pool size reached)`,
      );
    }

    this.logger.log(
      `Generated nonce: ${nonce} for session ${sessionId} | Pool size: ${session.nonces.length}`,
    );

    return nonceData;
  }

  /**
   * Validate a nonce, and if valid, consume (remove) it and return a fresh rotated nonce.
   */
  validateAndConsume(
    sessionId: string,
    nonce: string,
  ): { valid: boolean; reason?: string; newNonce?: NonceData } {
    const session = this.store.get(sessionId);

    if (!session) {
      this.logger.warn(`Validation failed: Session not found — ${sessionId}`);
      return { valid: false, reason: 'Session not found' };
    }

    const now = new Date();
    const nonceIndex = session.nonces.findIndex((n) => n.nonce === nonce);

    if (nonceIndex === -1) {
      this.logger.warn(
        `Validation failed: Nonce not found or already consumed — ${sessionId}`,
      );
      return {
        valid: false,
        reason: 'Nonce not found or already consumed (replay attack detected)',
      };
    }

    const nonceData = session.nonces[nonceIndex];

    if (now > nonceData.expiresAt) {
      // Remove expired nonce from pool
      session.nonces.splice(nonceIndex, 1);
      this.logger.warn(`Validation failed: Nonce expired — ${sessionId}`);
      return { valid: false, reason: 'Nonce expired' };
    }

    // Consume the nonce by removing it from the pool
    session.nonces.splice(nonceIndex, 1);
    this.logger.log(
      `Nonce validated and consumed: ${nonce} for session ${sessionId}`,
    );

    // Rotate: generate a new nonce
    const newNonce = this.generateNonce(sessionId);

    return { valid: true, newNonce };
   }

  /**
   * Get session by ID
   */
  getSession(sessionId: string): SessionData | undefined {
    return this.store.get(sessionId);
  }

  /**
   * Get all sessions (for debugging)
   */
  getAllSessions(): SessionData[] {
    return Array.from(this.store.values());
  }

  /**
   * Cleanup expired nonces and idle sessions
   */
  private cleanup(): void {
    const now = new Date();
    let cleaned = 0;

    for (const [sessionId, session] of this.store.entries()) {
      // Clean up nonces that expired more than 10 minutes ago
      session.nonces = session.nonces.filter(
        (n) => now.getTime() - n.expiresAt.getTime() <= 10 * 60 * 1000,
      );

      // If the session has no remaining nonces, delete the session
      if (session.nonces.length === 0) {
        this.store.delete(sessionId);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      this.logger.log(
        `Cleaned up ${cleaned} expired sessions. Active: ${this.store.size}`,
      );
    }
  }

  onModuleDestroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }
}
