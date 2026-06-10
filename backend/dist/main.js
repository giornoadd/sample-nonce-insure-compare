"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const app_module_1 = require("./app.module");
const nonce_rotation_interceptor_1 = require("./common/interceptors/nonce-rotation.interceptor");
const nonce_exception_filter_1 = require("./common/filters/nonce-exception.filter");
async function bootstrap() {
    const logger = new common_1.Logger('Bootstrap');
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use((0, cookie_parser_1.default)());
    app.enableCors({
        origin: ['http://localhost:3000'],
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.useGlobalInterceptors(new nonce_rotation_interceptor_1.NonceRotationInterceptor());
    app.useGlobalFilters(new nonce_exception_filter_1.NonceExceptionFilter());
    const port = 3001;
    await app.listen(port);
    logger.log(`🚀 NestJS backend running on http://localhost:${port}`);
    logger.log(`📋 Session init: http://localhost:${port}/api/session/init`);
    logger.log(`📋 Debug sessions: http://localhost:${port}/api/session/debug`);
    logger.log(`📋 Form submit: POST http://localhost:${port}/api/form/submit`);
}
bootstrap();
//# sourceMappingURL=main.js.map