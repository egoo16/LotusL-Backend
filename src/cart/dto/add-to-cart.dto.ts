import { IsUUID, IsNumber, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class AddToCartDto {
  @IsUUID()
  listingId: string;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  quantity?: number = 1;
}
