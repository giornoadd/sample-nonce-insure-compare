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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionController = void 0;
const common_1 = require("@nestjs/common");
const session_service_1 = require("./session.service");
let SessionController = class SessionController {
    sessionService;
    constructor(sessionService) {
        this.sessionService = sessionService;
    }
    initSession(req, res) {
        const existingSessionId = req.cookies?.['session_id'];
        const session = this.sessionService.getOrCreateSessionAndGenerateNonce(existingSessionId);
        res.cookie('session_id', session.sessionId, {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            maxAge: 30 * 60 * 1000,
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
};
exports.SessionController = SessionController;
__decorate([
    (0, common_1.Get)('init'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SessionController.prototype, "initSession", null);
__decorate([
    (0, common_1.Get)('debug'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SessionController.prototype, "debugSessions", null);
exports.SessionController = SessionController = __decorate([
    (0, common_1.Controller)('api/session'),
    __metadata("design:paramtypes", [session_service_1.SessionService])
], SessionController);
//# sourceMappingURL=session.controller.js.map