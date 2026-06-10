import type { Request } from 'express';
import { FormService } from './form.service';
import { SubmitFormDto } from './dto/submit-form.dto';
export declare class FormController {
    private readonly formService;
    private readonly logger;
    constructor(formService: FormService);
    submitForm(dto: SubmitFormDto, req: Request): import("./form.service").FormSubmitResult;
}
