import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { User, UserProvider } from '../users/entities/user.entity';
import { AuthResponseDto, mapUserToResponse } from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface TokenPair {
  access_token: string;
  refresh_token: string;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmailWithPassword(email);
    
    if (!user) {
      return null;
    }

    const isPasswordValid = await this.usersService.validatePassword(user, password);
    
    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  async validateOrCreateGoogleUser(
    email: string,
    firstName: string,
    lastName: string,
    googleId: string,
    profileImage?: string,
  ): Promise<User> {
    const existingUser = await this.usersService.findByProvider(
      UserProvider.GOOGLE,
      googleId,
    );

    if (existingUser) {
      return existingUser;
    }

    return this.usersService.createWithGoogle(
      email,
      firstName,
      lastName,
      googleId,
      profileImage,
    );
  }

  async login(user: User): Promise<AuthResponseDto> {
    const tokens = await this.generateTokens(user);
    
    return {
      ...tokens,
      user: mapUserToResponse(user),
    };
  }

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    if (registerDto.password !== registerDto.confirmPassword) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }

    const existingUser = await this.usersService.findByEmail(registerDto.email);
    
    if (existingUser) {
      throw new ConflictException('Este correo ya está registrado');
    }

    const { confirmPassword, ...createUserDto } = registerDto;
    
    const user = await this.usersService.create(createUserDto);
    const tokens = await this.generateTokens(user);

    return {
      ...tokens,
      user: mapUserToResponse(user),
    };
  }

  async googleAuth(user: User): Promise<AuthResponseDto> {
    const tokens = await this.generateTokens(user);
    
    return {
      ...tokens,
      user: mapUserToResponse(user),
    };
  }

  async refreshToken(userId: string): Promise<TokenPair> {
    const user = await this.usersService.findById(userId);
    
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Usuario no válido');
    }

    return this.generateTokens(user);
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await this.usersService.findByEmail(email);
    
    if (!user) {
      return { message: 'Si el correo existe, recibirás un enlace de recuperación' };
    }

    // TODO: Implement email sending
    // For now, just log the reset token that would be sent
    console.log(`[AUTH] Password reset requested for: ${email}`);
    console.log(`[AUTH] Reset token would be sent to email (email service not implemented yet)`);

    return { message: 'Si el correo existe, recibirás un enlace de recuperación' };
  }

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    // TODO: Implement actual token validation
    // For now, just a stub that accepts any non-empty token
    if (!token || token.length < 10) {
      throw new BadRequestException('Token inválido o expirado');
    }

    console.log(`[AUTH] Password reset with token: ${token.substring(0, 10)}...`);
    console.log(`[AUTH] New password would be set (password reset service not implemented yet)`);

    return { message: 'Contraseña actualizada correctamente' };
  }

  private async generateTokens(user: User): Promise<TokenPair> {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      }),
    ]);

    return {
      access_token,
      refresh_token,
    };
  }
}
