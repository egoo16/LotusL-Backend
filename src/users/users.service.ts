import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserProvider } from './entities/user.entity';
import { CreateUserDto, UpdateUserDto, UpdateProfileDto, UpdatePasswordDto } from './dto';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto & { password?: string }): Promise<User> {
    const existingUser = await this.findByEmail(createUserDto.email);
    
    if (existingUser) {
      throw new ConflictException('Este correo ya está registrado');
    }

    const hashedPassword = createUserDto.password
      ? await bcrypt.hash(createUserDto.password, BCRYPT_ROUNDS)
      : null;

    // Calcular edad si se provee birthDate
    let age: number | null = null;
    if (createUserDto.birthDate) {
      const birthDate = new Date(createUserDto.birthDate);
      const today = new Date();
      age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
    }

    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
      provider: createUserDto.provider || UserProvider.LOCAL,
      age,
    });

    return this.usersRepository.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      select: [
        'id',
        'email',
        'password',
        'firstName',
        'lastName',
        'role',
        'isActive',
        'provider',
        'profileImage',
      ],
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findByProvider(provider: UserProvider, providerId: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { provider, providerId },
    });
  }

  async createWithGoogle(
    email: string,
    firstName: string,
    lastName: string,
    googleId: string,
    profileImage?: string,
  ): Promise<User> {
    const existingUser = await this.findByEmail(email);
    
    if (existingUser) {
      return existingUser;
    }

    const user = this.usersRepository.create({
      email,
      firstName,
      lastName,
      provider: UserProvider.GOOGLE,
      providerId: googleId,
      profileImage: profileImage || null,
    });

    return this.usersRepository.save(user);
  }

  async updateProfile(id: string, updateProfileDto: UpdateProfileDto): Promise<User> {
    const user = await this.findById(id);
    
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Recalcular edad si cambia birthDate
    if (updateProfileDto.birthDate) {
      const birthDate = new Date(updateProfileDto.birthDate);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      (updateProfileDto as any).age = age;
    }

    Object.assign(user, updateProfileDto);
    return this.usersRepository.save(user);
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);
    
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    Object.assign(user, updateUserDto);
    return this.usersRepository.save(user);
  }

  async updatePassword(id: string, updatePasswordDto: UpdatePasswordDto): Promise<User> {
    // Validar que las contraseñas nuevas coincidan
    if (updatePasswordDto.newPassword !== updatePasswordDto.confirmPassword) {
      throw new BadRequestException('Las contraseñas nuevas no coinciden');
    }

    const user = await this.findByIdWithPassword(id);
    
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const isValid = await this.validatePassword(user, updatePasswordDto.currentPassword);
    if (!isValid) {
      throw new ConflictException('La contraseña actual es incorrecta');
    }

    user.password = await bcrypt.hash(updatePasswordDto.newPassword, BCRYPT_ROUNDS);
    return this.usersRepository.save(user);
  }

  private async findByIdWithPassword(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      select: [
        'id',
        'email',
        'password',
        'firstName',
        'lastName',
        'role',
        'isActive',
        'provider',
        'profileImage',
      ],
    });
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    if (!user.password) {
      return false;
    }
    return bcrypt.compare(password, user.password);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }
}
