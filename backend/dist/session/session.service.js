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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionService = void 0;
const common_1 = require("@nestjs/common");
const session_store_1 = require("./session.store");
let SessionService = class SessionService {
    sessionStore;
    constructor(sessionStore) {
        this.sessionStore = sessionStore;
    }
    getOrCreateSessionAndGenerateNonce(sessionId) {
        const session = this.sessionStore.getOrCreateSession(sessionId);
        const nonceData = this.sessionStore.generateNonce(session.sessionId);
        const ttlSeconds = Math.max(0, Math.floor((nonceData.expiresAt.getTime() - Date.now()) / 1000));
        return {
            sessionId: session.sessionId,
            nonce: nonceData.nonce,
            expiresAt: nonceData.expiresAt.toISOString(),
            ttlSeconds,
        };
    }
    validateAndConsume(sessionId, nonce) {
        return this.sessionStore.validateAndConsume(sessionId, nonce);
    }
    getSessionInfo(sessionId) {
        return this.sessionStore.getSession(sessionId);
    }
    getAllSessions() {
        return this.sessionStore.getAllSessions();
    }
};
exports.SessionService = SessionService;
exports.SessionService = SessionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [session_store_1.SessionStore])
], SessionService);
//# sourceMappingURL=session.service.js.map