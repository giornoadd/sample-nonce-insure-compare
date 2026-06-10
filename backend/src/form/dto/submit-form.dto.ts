import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class SubmitFormDto {
  @IsNotEmpty()
  @IsString()
  nonce!: string;

  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsNotEmpty()
  @IsString()
  insuranceTier!: string;

  @IsNotEmpty()
  @IsString()
  carBrand!: string;

  @IsNotEmpty()
  @IsString()
  carModel!: string;

  @IsNotEmpty()
  @IsString()
  carYear!: string;

  @IsOptional()
  @IsString()
  carSubModel?: string;
}
