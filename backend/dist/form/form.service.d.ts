import { SubmitFormDto } from './dto/submit-form.dto';
export interface FormSubmitResult {
    success: boolean;
    message: string;
    submittedData: Record<string, string>;
    estimatedPremium: number;
    currency: string;
    timestamp: string;
}
export declare class FormService {
    private readonly logger;
    processSubmission(dto: SubmitFormDto): FormSubmitResult;
}
