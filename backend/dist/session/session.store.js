"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SessionStore_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionStore = void 0;
const common_1 = require("@nestjs/common");
const uuid_1 = require("uuid");
let SessionStore = SessionStore_1 = class SessionStore {
    logger = new common_1.Logger(SessionStore_1.name);
    store = new Map();
    NONCE_TTL_MS = 5 * 60 * 1000;
    MAX_POOL_SIZE = 5;
    cleanupInterval;
    constructor() {
        this.cleanupInterval = setInterval(() => this.cleanup(), 60_000);
    }
    getOrCreateSession(sessionId) {
        if (sessionId) {
            const existing = this.store.get(sessionId);
            if (existing) {
                return existing;
            }
        }
        const newSessionId = sessionId || (0, uuid_1.v4)();
        const session = {
            sessionId: newSessionId,
            nonces: [],
        };
        this.store.set(newSessionId, session);
        this.logger.log(`Session created: ${newSessionId}`);
        return session;
    }
    generateNonce(sessionId) {
        const session = this.getOrCreateSession(sessionId);
        const nonce = (0, uuid_1.v4)();
        const now = new Date();
        const expiresAt = new Date(now.getTime() + this.NONCE_TTL_MS);
        const nonceData = {
            nonce,
            createdAt: now,
            expiresAt,
        };
        session.nonces.push(nonceData);
        if (session.nonces.length > this.MAX_POOL_SIZE) {
            const evicted = session.nonces.shift();
            this.logger.log(`Evicted oldest nonce for session ${sessionId}: ${evicted?.nonce} (Max pool size reached)`);
        }
        this.logger.log(`Generated nonce: ${nonce} for session ${sessionId} | Pool size: ${session.nonces.length}`);
        return nonceData;
    }
    validateAndConsume(sessionId, nonce) {
        const session = this.store.get(sessionId);
        if (!session) {
            this.logger.warn(`Validation failed: Session not found — ${sessionId}`);
            return { valid: false, reason: 'Session not found' };
        }
        const now = new Date();
        const nonceIndex = session.nonces.findIndex((n) => n.nonce === nonce);
        if (nonceIndex === -1) {
            this.logger.warn(`Validation failed: Nonce not found or already consumed — ${sessionId}`);
            return {
                valid: false,
                reason: 'Nonce not found or already consumed (replay attack detected)',
            };
        }
        const nonceData = session.nonces[nonceIndex];
        if (now > nonceData.expiresAt) {
            session.nonces.splice(nonceIndex, 1);
            this.logger.warn(`Validation failed: Nonce expired — ${sessionId}`);
            return { valid: false, reason: 'Nonce expired' };
        }
        session.nonces.splice(nonceIndex, 1);
        this.logger.log(`Nonce validated and consumed: ${nonce} for session ${sessionId}`);
        const newNonce = this.generateNonce(sessionId);
        return { valid: true, newNonce };
    }
    getSession(sessionId) {
        return this.store.get(sessionId);
    }
    getAllSessions() {
        return Array.from(this.store.values());
    }
    cleanup() {
        const now = new Date();
        let cleaned = 0;
        for (const [sessionId, session] of this.store.entries()) {
            session.nonces = session.nonces.filter((n) => now.getTime() - n.expiresAt.getTime() <= 10 * 60 * 1000);
            if (session.nonces.length === 0) {
                this.store.delete(sessionId);
                cleaned++;
            }
        }
        if (cleaned > 0) {
            this.logger.log(`Cleaned up ${cleaned} expired sessions. Active: ${this.store.size}`);
        }
    }
    onModuleDestroy() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
        }
    }
};
exports.SessionStore = SessionStore;
exports.SessionStore = SessionStore = SessionStore_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], SessionStore);
//# sourceMappingURL=session.store.js.map