export interface NonceData {
    nonce: string;
    createdAt: Date;
    expiresAt: Date;
}
export interface SessionData {
    sessionId: string;
    nonces: NonceData[];
}
export declare class SessionStore {
    private readonly logger;
    private readonly store;
    private readonly NONCE_TTL_MS;
    private readonly MAX_POOL_SIZE;
    private cleanupInterval;
    constructor();
    getOrCreateSession(sessionId?: string): SessionData;
    generateNonce(sessionId: string): NonceData;
    validateAndConsume(sessionId: string, nonce: string): {
        valid: boolean;
        reason?: string;
        newNonce?: NonceData;
    };
    getSession(sessionId: string): SessionData | undefined;
    getAllSessions(): SessionData[];
    private cleanup;
    onModuleDestroy(): void;
}
