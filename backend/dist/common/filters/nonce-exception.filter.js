"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NonceExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let NonceExceptionFilter = class NonceExceptionFilter {
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const status = exception.getStatus();
        const exceptionResponse = exception.getResponse();
        let errorData = {};
        if (typeof exceptionResponse === 'string') {
            errorData = { error: exceptionResponse };
        }
        else if (typeof exceptionResponse === 'object' &&
            exceptionResponse !== null) {
            errorData = exceptionResponse;
        }
        if (errorData.success === undefined) {
            errorData.success = false;
        }
        const rotation = request['nonceRotation'];
        if (rotation) {
            errorData.nonce = {
                consumed: true,
                newNonce: rotation.newNonce,
                newExpiresAt: rotation.newExpiresAt,
            };
        }
        response.status(status).json(errorData);
    }
};
exports.NonceExceptionFilter = NonceExceptionFilter;
exports.NonceExceptionFilter = NonceExceptionFilter = __decorate([
    (0, common_1.Catch)(common_1.HttpException)
], NonceExceptionFilter);
//# sourceMappingURL=nonce-exception.filter.js.map