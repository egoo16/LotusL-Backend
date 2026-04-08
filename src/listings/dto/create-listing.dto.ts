import {
  IsString,
  IsUUID,
  IsEnum,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { Condition, PhysicalState } from '../../books/entities/enums';

export class CreateListingDto {
  @IsUUID()
  bookId: string;

  @IsOptional()
  @IsString()
  edition?: string;

  @IsEnum(Condition)
  condition: Condition;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number = 1;

  @IsOptional()
  @IsString()
  coverImage?: string;

  // Note: Images are now managed via separate /images endpoints
  // Use POST /images/listing/:listingId/bulk to add images after creating listing

  @IsOptional()
  @IsString()
  observations?: string;

  @IsOptional()
  @IsEnum(PhysicalState)
  physicalState?: PhysicalState;
}
