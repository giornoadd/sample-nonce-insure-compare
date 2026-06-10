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
var NonceGuard_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NonceGuard = void 0;
const common_1 = require("@nestjs/common");
const session_service_1 = require("../../session/session.service");
let NonceGuard = NonceGuard_1 = class NonceGuard {
    sessionService;
    logger = new common_1.Logger(NonceGuard_1.name);
    constructor(sessionService) {
        this.sessionService = sessionService;
    }
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const sessionId = request.cookies?.['session_id'];
        const nonce = request.body?.nonce;
        this.logger.log(`Validating & consuming nonce — Session: ${sessionId || 'MISSING'} | Nonce: ${nonce || 'MISSING'}`);
        if (!sessionId) {
            throw new common_1.ForbiddenException({
                success: false,
                error: 'Missing session_id cookie',
                code: 'MISSING_SESSION',
            });
        }
        if (!nonce) {
            throw new common_1.ForbiddenException({
                success: false,
                error: 'Missing nonce in request body',
                code: 'MISSING_NONCE',
            });
        }
        const result = this.sessionService.validateAndConsume(sessionId, nonce);
        if (!result.valid) {
            this.logger.warn(`Nonce verification failed: ${result.reason}`);
            throw new common_1.ForbiddenException({
                success: false,
                error: result.reason,
                code: 'INVALID_NONCE',
            });
        }
        if (result.newNonce) {
            request['nonceRotation'] = {
                consumedNonce: nonce,
                newNonce: result.newNonce.nonce,
                newExpiresAt: result.newNonce.expiresAt.toISOString(),
            };
        }
        this.logger.log(`Nonce validated and consumed successfully for session ${sessionId}`);
        return true;
    }
};
exports.NonceGuard = NonceGuard;
exports.NonceGuard = NonceGuard = NonceGuard_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [session_service_1.SessionService])
], NonceGuard);
//# sourceMappingURL=nonce.guard.js.map