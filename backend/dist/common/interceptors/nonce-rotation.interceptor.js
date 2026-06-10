"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NonceRotationInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
let NonceRotationInterceptor = class NonceRotationInterceptor {
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        return next.handle().pipe((0, operators_1.map)((data) => {
            const rotation = request['nonceRotation'];
            if (rotation && data && typeof data === 'object') {
                return {
                    ...data,
                    nonce: {
                        consumed: true,
                        newNonce: rotation.newNonce,
                        newExpiresAt: rotation.newExpiresAt,
                    },
                };
            }
            return data;
        }));
    }
};
exports.NonceRotationInterceptor = NonceRotationInterceptor;
exports.NonceRotationInterceptor = NonceRotationInterceptor = __decorate([
    (0, common_1.Injectable)()
], NonceRotationInterceptor);
//# sourceMappingURL=nonce-rotation.interceptor.js.map