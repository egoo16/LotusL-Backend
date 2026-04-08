import { IsOptional, IsEnum, IsNumberString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { Condition, PhysicalState } from '../../books/entities/enums';

export class ListingQueryDto {
  @IsOptional()
  @IsEnum(Condition)
  condition?: Condition;

  @IsOptional()
  @IsNumberString()
  minPrice?: string;

  @IsOptional()
  @IsNumberString()
  maxPrice?: string;

  @IsOptional()
  @IsEnum(PhysicalState)
  physicalState?: PhysicalState;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number = 20;
}
