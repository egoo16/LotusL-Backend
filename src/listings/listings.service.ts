import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookListing, ListingStatus } from '../books/entities';
import { CreateListingDto, UpdateListingDto, ListingQueryDto } from './dto';

@Injectable()
export class ListingsService {
  constructor(
    @InjectRepository(BookListing)
    private listingsRepository: Repository<BookListing>,
  ) {}

  async findAll(
    query: ListingQueryDto,
  ): Promise<{ listings: BookListing[]; total: number }> {
    const { condition, minPrice, maxPrice, physicalState, page = 1, limit = 20 } = query;

    const queryBuilder = this.listingsRepository
      .createQueryBuilder('listing')
      .leftJoinAndSelect('listing.book', 'book');

    // Only published listings
    queryBuilder.andWhere('listing.status = :status', { status: ListingStatus.PUBLISHED });

    // Filter by condition
    if (condition) {
      queryBuilder.andWhere('listing.condition = :condition', { condition });
    }

    // Filter by price range
    if (minPrice !== undefined) {
      queryBuilder.andWhere('listing.price >= :minPrice', { minPrice });
    }
    if (maxPrice !== undefined) {
      queryBuilder.andWhere('listing.price <= :maxPrice', { maxPrice });
    }

    // Filter by physical state
    if (physicalState) {
      queryBuilder.andWhere('listing.physicalState = :physicalState', { physicalState });
    }

    // Filter by availability (stock > 0)
    queryBuilder.andWhere('listing.stock > 0');

    // Pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by createdAt descending
    queryBuilder.orderBy('listing.createdAt', 'DESC');

    const [listings, total] = await queryBuilder.getManyAndCount();

    return { listings, total };
  }

  async findOne(id: string): Promise<BookListing | null> {
    const listing = await this.listingsRepository.findOne({
      where: { id },
      relations: ['book'],
    });

    return listing;
  }

  async findByBook(bookId: string): Promise<BookListing[]> {
    return this.listingsRepository.find({
      where: {
        bookId,
        status: ListingStatus.PUBLISHED,
      },
      relations: ['book'],
      order: { price: 'ASC' },
    });
  }

  async create(dto: CreateListingDto, sellerName: string, isAdmin: boolean): Promise<BookListing> {
    const status = isAdmin ? ListingStatus.PUBLISHED : ListingStatus.PENDING_APPROVAL;

    // Create listing without images (images are now handled via separate Image entity)
    const listing = this.listingsRepository.create({
      bookId: dto.bookId,
      edition: dto.edition,
      condition: dto.condition,
      price: dto.price,
      stock: dto.stock,
      coverImage: dto.coverImage,
      observations: dto.observations,
      physicalState: dto.physicalState,
      sellerName,
      status,
    } as BookListing);

    return this.listingsRepository.save(listing) as Promise<BookListing>;
  }

  async update(id: string, dto: UpdateListingDto): Promise<BookListing> {
    const listing = await this.listingsRepository.findOne({ where: { id } });

    if (!listing) {
      throw new NotFoundException(`Listing con ID ${id} no encontrado`);
    }

    Object.assign(listing, dto);
    return this.listingsRepository.save(listing);
  }

  async remove(id: string): Promise<void> {
    const listing = await this.listingsRepository.findOne({ where: { id } });

    if (!listing) {
      throw new NotFoundException(`Listing con ID ${id} no encontrado`);
    }

    // Archive instead of hard delete
    listing.status = ListingStatus.ARCHIVED;
    await this.listingsRepository.save(listing);
  }

  isAvailable(listing: BookListing): boolean {
    return listing.stock > 0 && listing.status === ListingStatus.PUBLISHED;
  }

  async decrementStock(listingId: string, quantity: number = 1): Promise<BookListing> {
    const listing = await this.findOne(listingId);
    
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    
    listing.stock -= quantity;
    
    // Auto agotado when stock reaches 0
    if (listing.stock <= 0) {
      listing.stock = 0;
      listing.status = ListingStatus.SOLD_OUT;
    }
    
    return this.listingsRepository.save(listing);
  }

  async incrementStock(listingId: string, quantity: number = 1): Promise<BookListing> {
    const listing = await this.findOne(listingId);
    
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    
    listing.stock += quantity;
    
    // If was SOLD_OUT and now has stock, revert to PUBLISHED
    if (listing.status === ListingStatus.SOLD_OUT && listing.stock > 0) {
      listing.status = ListingStatus.PUBLISHED;
    }
    
    return this.listingsRepository.save(listing);
  }

  async findPending(): Promise<BookListing[]> {
    return this.listingsRepository.find({
      where: { status: ListingStatus.PENDING_APPROVAL },
      relations: ['book'],
      order: { createdAt: 'DESC' },
    });
  }

  async findBySeller(sellerName: string): Promise<BookListing[]> {
    return this.listingsRepository.find({
      where: { sellerName },
      relations: ['book'],
      order: { createdAt: 'DESC' },
    });
  }

  async approve(id: string): Promise<BookListing> {
    const listing = await this.findOne(id);

    if (!listing) {
      throw new NotFoundException(`Listing con ID ${id} no encontrado`);
    }

    listing.status = ListingStatus.PUBLISHED;
    return this.listingsRepository.save(listing);
  }

  async reject(id: string): Promise<BookListing> {
    const listing = await this.findOne(id);

    if (!listing) {
      throw new NotFoundException(`Listing con ID ${id} no encontrado`);
    }

    listing.status = ListingStatus.ARCHIVED;
    return this.listingsRepository.save(listing);
  }
}
