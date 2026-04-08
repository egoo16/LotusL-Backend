import { IsString, IsNotEmpty, IsOptional, IsEnum, IsNumber, MaxLength, IsUrl } from 'class-validator';
import { BookStatus } from '../entities/enums';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  author: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  isbn?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  publisher?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  category?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  language?: string;

  @IsNumber()
  @IsOptional()
  year?: number;

  @IsNumber()
  @IsOptional()
  pages?: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  coverImage?: string;

  @IsEnum(BookStatus)
  @IsOptional()
  status?: BookStatus;
}
