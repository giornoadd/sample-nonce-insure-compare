import type { Request, Response } from 'express';
import { SessionService } from './session.service';
export declare class SessionController {
    private readonly sessionService;
    constructor(sessionService: SessionService);
    initSession(req: Request, res: Response): {
        success: boolean;
        data: {
            sessionId: string;
            nonce: string;
            expiresAt: string;
            ttlSeconds: number;
        };
    };
    debugSessions(): {
        success: boolean;
        count: number;
        sessions: {
            sessionId: string;
            nonces: {
                nonce: string;
                expiresAt: string;
                isExpired: boolean;
            }[];
        }[];
    };
}
