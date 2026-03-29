import { IsString } from 'class-validator';

export class GoogleAuthDto {
  @IsString()
  googleToken: string;
}
