import { ExceptionFilter, ArgumentsHost, HttpException } from '@nestjs/common';
export declare class NonceExceptionFilter implements ExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost): void;
}
