import { Injectable, Logger } from '@nestjs/common';
import { SubmitFormDto } from './dto/submit-form.dto';

export interface FormSubmitResult {
  success: boolean;
  message: string;
  submittedData: Record<string, string>;
  estimatedPremium: number;
  currency: string;
  timestamp: string;
}

@Injectable()
export class FormService {
  private readonly logger = new Logger(FormService.name);

  /**
   * Process the insurance form submission
   * In a real app, this would call insurance premium calculation APIs
   */
  processSubmission(dto: SubmitFormDto): FormSubmitResult {
    this.logger.log(
      `Processing form: ${dto.carBrand} ${dto.carModel} (${dto.carYear}) — Tier ${dto.insuranceTier}`,
    );

    // Simulate premium calculation based on tier
    const basePremiums: Record<string, number> = {
      'type-1': 15000,
      'type-2-plus': 10000,
      'type-2': 8000,
      'type-3-plus': 6000,
      'type-3': 4000,
    };

    const basePremium = basePremiums[dto.insuranceTier] || 10000;

    // Apply year multiplier (newer cars cost more)
    const currentYear = new Date().getFullYear();
    const carAge = currentYear - parseInt(dto.carYear, 10);
    const yearMultiplier = Math.max(0.7, 1 - carAge * 0.03);

    // Apply brand multiplier
    const luxuryBrands = ['BMW', 'Mercedes-Benz', 'Audi', 'Volvo', 'Lexus'];
    const brandMultiplier = luxuryBrands.includes(dto.carBrand) ? 1.5 : 1.0;

    const estimatedPremium = Math.round(
      basePremium * yearMultiplier * brandMultiplier,
    );

    return {
      success: true,
      message: 'Form submitted successfully! Premium calculated.',
      submittedData: {
        insuranceTier: dto.insuranceTier,
        carBrand: dto.carBrand,
        carModel: dto.carModel,
        carYear: dto.carYear,
        carSubModel: dto.carSubModel || 'N/A',
      },
      estimatedPremium,
      currency: 'THB',
      timestamp: new Date().toISOString(),
    };
  }
}
