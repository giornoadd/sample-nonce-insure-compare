import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Logger,
} from '@nestjs/common';
import type { Request } from 'express';
import { FormService } from './form.service';
import { SubmitFormDto } from './dto/submit-form.dto';
import { NonceGuard } from '../common/guards/nonce.guard';

@Controller('api/form')
export class FormController {
  private readonly logger = new Logger(FormController.name);

  constructor(private readonly formService: FormService) {}

  /**
   * Submit the insurance form.
   * Protected by NonceGuard — validation and consumption happen in the Guard.
   * The new rotated nonce is automatically appended to the response by the NonceRotationInterceptor.
   */
  @Post('submit')
  @UseGuards(NonceGuard)
  submitForm(@Body() dto: SubmitFormDto, @Req() req: Request) {
    const sessionId = req.cookies['session_id'];

    this.logger.log(`Form submitted for session: ${sessionId}`);

    // Process the form (business logic only)
    return this.formService.processSubmission(dto);
  }
}
