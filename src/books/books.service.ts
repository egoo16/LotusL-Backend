import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, FindOptionsWhere } from 'typeorm';
import { Book, BookStatus } from './entities/book.entity';
import { BookListing, ListingStatus } from './entities/book-listing.entity';
import { CreateBookDto, UpdateBookDto, BookQueryDto } from './dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private booksRepository: Repository<Book>,
    @InjectRepository(BookListing)
    private listingsRepository: Repository<BookListing>,
  ) {}

  async findAll(query: BookQueryDto): Promise<{ books: Book[]; total: number }> {
    const { search, category, author, language, minPrice, maxPrice, page = 1, limit = 20 } = query;

    const queryBuilder = this.booksRepository
      .createQueryBuilder('book')
      .leftJoin('book.listings', 'listings', 'listings.status = :listingStatus', { 
        listingStatus: ListingStatus.PUBLISHED 
      });

    // Only published books
    queryBuilder.andWhere('book.status = :status', { status: BookStatus.PUBLISHED });

    // Search filter - ILIKE on multiple fields
    if (search) {
      queryBuilder.andWhere(
        `(book.title ILIKE :search OR book.author ILIKE :search OR book.isbn ILIKE :search OR book.publisher ILIKE :search OR book.category ILIKE :search OR book.description ILIKE :search)`,
        { search: `%${search}%` },
      );
    }

    // Category filter
    if (category) {
      queryBuilder.andWhere('book.category ILIKE :category', { category: `%${category}%` });
    }

    // Author filter
    if (author) {
      queryBuilder.andWhere('book.author ILIKE :author', { author: `%${author}%` });
    }

    // Language filter
    if (language) {
      queryBuilder.andWhere('book.language = :language', { language });
    }

    // Price filters - only filter if min/max price specified
    if (minPrice !== undefined) {
      queryBuilder.andWhere('listings.stock > 0 AND listings.price >= :minPrice', { minPrice });
    }
    if (maxPrice !== undefined) {
      queryBuilder.andWhere('listings.stock > 0 AND listings.price <= :maxPrice', { maxPrice });
    }

    // Group by book.id
    queryBuilder.groupBy('book.id');

    // Select with aggregate for price
    queryBuilder
      .select('book')
      .addSelect('MIN(listings.price)', 'minPrice')
      .addSelect('COUNT(listings.id)', 'listingsCount');

    // Pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Order by createdAt descending
    queryBuilder.orderBy('book.createdAt', 'DESC');

    const [results, total] = await queryBuilder.getManyAndCount();

    // Now fetch listings separately for the books we got
    const bookIds = results.map(b => b.id);
    const listingsMap = new Map<string, BookListing[]>();

    if (bookIds.length > 0) {
      const listings = await this.listingsRepository
        .createQueryBuilder('listing')
        .where('listing.bookId IN (:...bookIds)', { bookIds })
        .andWhere('listing.status = :status', { status: ListingStatus.PUBLISHED })
        .andWhere('listing.stock > 0')
        .getMany();

      // Group by bookId
      listings.forEach(listing => {
        const existing = listingsMap.get(listing.bookId) || [];
        existing.push(listing);
        listingsMap.set(listing.bookId, existing);
      });
    }

    // Attach listings to books
    const books = results.map(book => ({
      ...book,
      listings: listingsMap.get(book.id) || [],
    }));

    return { books, total };
  }

  async findOne(id: string): Promise<Book | null> {
    const book = await this.booksRepository.findOne({
      where: { id },
      relations: ['listings'],
    });

    if (!book) {
      return null;
    }

    // Get listings count and min price from published listings
    const listingsStats = await this.listingsRepository
      .createQueryBuilder('listing')
      .select('COUNT(*)', 'count')
      .addSelect('MIN(listing.price)', 'minPrice')
      .where('listing.bookId = :bookId', { bookId: id })
      .andWhere('listing.status = :status', { status: ListingStatus.PUBLISHED })
      .getRawOne();

    (book as any).listingsCount = parseInt(listingsStats.count, 10);
    (book as any).minPrice = listingsStats.minPrice ? parseFloat(listingsStats.minPrice) : null;

    return book;
  }

  async create(dto: CreateBookDto): Promise<Book> {
    const book = this.booksRepository.create({
      ...dto,
      status: dto.status || BookStatus.DRAFT,
    });
    return this.booksRepository.save(book);
  }

  async update(id: string, dto: UpdateBookDto): Promise<Book> {
    const book = await this.booksRepository.findOne({ where: { id } });

    if (!book) {
      throw new NotFoundException(`Libro con ID ${id} no encontrado`);
    }

    Object.assign(book, dto);
    return this.booksRepository.save(book);
  }

  async remove(id: string): Promise<void> {
    const book = await this.booksRepository.findOne({ where: { id } });

    if (!book) {
      throw new NotFoundException(`Libro con ID ${id} no encontrado`);
    }

    // Archive instead of hard delete
    book.status = BookStatus.ARCHIVED;
    await this.booksRepository.save(book);
  }

  async findBySeller(sellerId: string): Promise<Book[]> {
    // Find all books that have listings by this seller
    const books = await this.booksRepository
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.listings', 'listings', 'listings.sellerName = :sellerId', { sellerId })
      .where('listings.id IS NOT NULL')
      .orderBy('book.createdAt', 'DESC')
      .getMany();

    return books;
  }
}
