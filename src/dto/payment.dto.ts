import { IsNumber, Min, IsNotEmpty, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { DECIMAL_REGEX } from '../common/constants';

export class PaymentDto {
  @IsString()
  @IsNotEmpty()
  paymentId: string;

  @IsString()
  @IsNotEmpty()
  customerId: string;

  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const normalized = value.trim();
    if (!DECIMAL_REGEX.test(normalized)) return Number.NaN;
    return Number(normalized);
  })
  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(0)
  amount: number;
}
