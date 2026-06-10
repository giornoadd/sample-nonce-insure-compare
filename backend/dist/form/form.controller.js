"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var FormController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormController = void 0;
const common_1 = require("@nestjs/common");
const form_service_1 = require("./form.service");
const submit_form_dto_1 = require("./dto/submit-form.dto");
const nonce_guard_1 = require("../common/guards/nonce.guard");
let FormController = FormController_1 = class FormController {
    formService;
    logger = new common_1.Logger(FormController_1.name);
    constructor(formService) {
        this.formService = formService;
    }
    submitForm(dto, req) {
        const sessionId = req.cookies['session_id'];
        this.logger.log(`Form submitted for session: ${sessionId}`);
        return this.formService.processSubmission(dto);
    }
};
exports.FormController = FormController;
__decorate([
    (0, common_1.Post)('submit'),
    (0, common_1.UseGuards)(nonce_guard_1.NonceGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [submit_form_dto_1.SubmitFormDto, Object]),
    __metadata("design:returntype", void 0)
], FormController.prototype, "submitForm", null);
exports.FormController = FormController = FormController_1 = __decorate([
    (0, common_1.Controller)('api/form'),
    __metadata("design:paramtypes", [form_service_1.FormService])
], FormController);
//# sourceMappingURL=form.controller.js.map