import { SessionStore, SessionData, NonceData } from './session.store';
export interface SessionInitResponse {
    sessionId: string;
    nonce: string;
    expiresAt: string;
    ttlSeconds: number;
}
export declare class SessionService {
    private readonly sessionStore;
    constructor(sessionStore: SessionStore);
    getOrCreateSessionAndGenerateNonce(sessionId?: string): SessionInitResponse;
    validateAndConsume(sessionId: string, nonce: string): {
        valid: boolean;
        reason?: string;
        newNonce?: NonceData;
    };
    getSessionInfo(sessionId: string): SessionData | undefined;
    getAllSessions(): SessionData[];
}
