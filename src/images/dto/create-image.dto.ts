import { IsString, IsNotEmpty, IsEnum, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { ImageType } from '../../books/entities';

export class CreateImageDto {
  @IsString()
  @IsNotEmpty()
  listingId: string;

  @IsString()
  @IsNotEmpty()
  url: string;

  @IsString()
  @IsOptional()
  filename?: string;

  @IsEnum(ImageType)
  @IsOptional()
  type?: ImageType;

  @IsNumber()
  @IsOptional()
  @Min(0)
  displayOrder?: number;

  @IsNumber()
  @IsOptional()
  size?: number;

  @IsString()
  @IsOptional()
  mimeType?: string;
}
