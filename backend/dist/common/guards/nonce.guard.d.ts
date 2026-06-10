import { CanActivate, ExecutionContext } from '@nestjs/common';
import { SessionService } from '../../session/session.service';
export declare class NonceGuard implements CanActivate {
    private readonly sessionService;
    private readonly logger;
    constructor(sessionService: SessionService);
    canActivate(context: ExecutionContext): boolean;
}
