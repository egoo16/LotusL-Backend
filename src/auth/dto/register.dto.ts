import { IsEmail, IsString, MinLength, MaxLength, Matches, IsOptional } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  firstName: string;

  @IsString()
  @MinLength(2)
  @MaxLength(50)
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  // @MinLength(8)
  // @MaxLength(100)
  // @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/, {
  //   message: 'La contraseña debe tener al menos 8 caracteres, una mayúscula y un número',
  // })
  password: string;

  @IsString()
  // @MinLength(8)`
  confirmPassword: string;
}
