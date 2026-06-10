import { Module, Global } from '@nestjs/common';
import { SessionController } from './session.controller';
import { SessionService } from './session.service';
import { SessionStore } from './session.store';

@Global()
@Module({
  controllers: [SessionController],
  providers: [SessionService, SessionStore],
  exports: [SessionService, SessionStore],
})
export class SessionModule {}
