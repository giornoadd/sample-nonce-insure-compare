"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var FormService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormService = void 0;
const common_1 = require("@nestjs/common");
let FormService = FormService_1 = class FormService {
    logger = new common_1.Logger(FormService_1.name);
    processSubmission(dto) {
        this.logger.log(`Processing form: ${dto.carBrand} ${dto.carModel} (${dto.carYear}) — Tier ${dto.insuranceTier}`);
        const basePremiums = {
            'type-1': 15000,
            'type-2-plus': 10000,
            'type-2': 8000,
            'type-3-plus': 6000,
            'type-3': 4000,
        };
        const basePremium = basePremiums[dto.insuranceTier] || 10000;
        const currentYear = new Date().getFullYear();
        const carAge = currentYear - parseInt(dto.carYear, 10);
        const yearMultiplier = Math.max(0.7, 1 - carAge * 0.03);
        const luxuryBrands = ['BMW', 'Mercedes-Benz', 'Audi', 'Volvo', 'Lexus'];
        const brandMultiplier = luxuryBrands.includes(dto.carBrand) ? 1.5 : 1.0;
        const estimatedPremium = Math.round(basePremium * yearMultiplier * brandMultiplier);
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
};
exports.FormService = FormService;
exports.FormService = FormService = FormService_1 = __decorate([
    (0, common_1.Injectable)()
], FormService);
//# sourceMappingURL=form.service.js.map