import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Address } from './entities/address.entity';
import { CreateAddressDto, UpdateAddressDto } from './dto';

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(Address)
    private addressesRepository: Repository<Address>,
  ) {}

  async create(userId: string, createAddressDto: CreateAddressDto): Promise<Address> {
    // Si se establece como predeterminada, quitar la marca de las demás
    if (createAddressDto.isDefault) {
      await this.addressesRepository.update(
        { userId, isDefault: true },
        { isDefault: false },
      );
    }

    const address = this.addressesRepository.create({
      ...createAddressDto,
      userId,
    });

    return this.addressesRepository.save(address);
  }

  async findAllByUser(userId: string): Promise<Address[]> {
    return this.addressesRepository.find({
      where: { userId },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Address> {
    const address = await this.addressesRepository.findOne({
      where: { id, userId },
    });

    if (!address) {
      throw new NotFoundException(`Dirección con ID ${id} no encontrada`);
    }

    return address;
  }

  async update(id: string, userId: string, updateAddressDto: UpdateAddressDto): Promise<Address> {
    const address = await this.findOne(id, userId);

    // Si se establece como predeterminada, quitar la marca de las demás
    if (updateAddressDto.isDefault && !address.isDefault) {
      await this.addressesRepository.update(
        { userId, isDefault: true },
        { isDefault: false },
      );
    }

    Object.assign(address, updateAddressDto);
    return this.addressesRepository.save(address);
  }

  async remove(id: string, userId: string): Promise<void> {
    const address = await this.findOne(id, userId);
    
    // Guardar si era la dirección predeterminada
    const wasDefault = address.isDefault;
    
    await this.addressesRepository.remove(address);

    // Si era la predeterminada, establecer la primera disponible como predeterminada
    if (wasDefault) {
      const remainingAddresses = await this.addressesRepository.find({
        where: { userId },
        order: { createdAt: 'DESC' },
        take: 1,
      });

      if (remainingAddresses.length > 0) {
        await this.addressesRepository.update(
          { id: remainingAddresses[0].id },
          { isDefault: true },
        );
      }
    }
  }

  async setDefault(id: string, userId: string): Promise<Address> {
    // Quitar marca de predeterminada de todas las direcciones del usuario
    await this.addressesRepository.update(
      { userId, isDefault: true },
      { isDefault: false },
    );

    // Establecer la nueva dirección como predeterminada
    const address = await this.findOne(id, userId);
    address.isDefault = true;

    return this.addressesRepository.save(address);
  }
}
