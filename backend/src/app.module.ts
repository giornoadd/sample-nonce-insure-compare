import { Module } from '@nestjs/common';
import { SessionModule } from './session/session.module';
import { FormModule } from './form/form.module';

@Module({
  imports: [SessionModule, FormModule],
})
export class AppModule {}
