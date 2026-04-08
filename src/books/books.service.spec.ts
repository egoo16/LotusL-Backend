import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BooksService } from './books.service';
import { Book, BookStatus } from './entities/book.entity';
import { BookListing, ListingStatus } from './entities/book-listing.entity';
import { CreateBookDto, BookQueryDto } from './dto';

describe('BooksService', () => {
  let service: BooksService;
  let booksRepository: Repository<Book>;
  let listingsRepository: Repository<BookListing>;

  const mockBooksRepository = {
    createQueryBuilder: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockListingsRepository = {
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        {
          provide: getRepositoryToken(Book),
          useValue: mockBooksRepository,
        },
        {
          provide: getRepositoryToken(BookListing),
          useValue: mockListingsRepository,
        },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
    booksRepository = module.get<Repository<Book>>(getRepositoryToken(Book));
    listingsRepository = module.get<Repository<BookListing>>(getRepositoryToken(BookListing));

    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should search by title with ILIKE', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockBooksRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await service.findAll({ search: 'Harry Potter' } as BookQueryDto);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        expect.stringContaining('ILIKE'),
        expect.any(Object),
      );
    });

    it('should filter by category', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockBooksRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await service.findAll({ category: 'Fiction' } as BookQueryDto);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        expect.stringContaining('category ILIKE'),
        { category: '%Fiction%' },
      );
    });

    it('should filter by price range (minPrice/maxPrice)', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockBooksRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await service.findAll({ minPrice: 10, maxPrice: 50 } as BookQueryDto);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'listings.price >= :minPrice',
        { minPrice: 10 },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'listings.price <= :maxPrice',
        { maxPrice: 50 },
      );
    });

    it('should paginate correctly', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockBooksRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await service.findAll({ page: 2, limit: 10 } as BookQueryDto);

      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(10); // (2-1) * 10
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(10);
    });
  });

  describe('create', () => {
    it('should create book with default status DRAFT', async () => {
      const createDto: CreateBookDto = {
        title: 'Test Book',
        author: 'Test Author',
      };

      const mockBook = {
        id: '123',
        ...createDto,
        status: BookStatus.DRAFT,
      };

      mockBooksRepository.create.mockReturnValue(mockBook);
      mockBooksRepository.save.mockResolvedValue(mockBook);

      const result = await service.create(createDto);

      expect(mockBooksRepository.create).toHaveBeenCalledWith({
        ...createDto,
        status: BookStatus.DRAFT,
      });
      expect(result.status).toBe(BookStatus.DRAFT);
    });

    it('should use provided status when given', async () => {
      const createDto: CreateBookDto = {
        title: 'Test Book',
        author: 'Test Author',
        status: BookStatus.PUBLISHED,
      };

      const mockBook = {
        id: '123',
        ...createDto,
      };

      mockBooksRepository.create.mockReturnValue(mockBook);
      mockBooksRepository.save.mockResolvedValue(mockBook);

      const result = await service.create(createDto);

      expect(mockBooksRepository.create).toHaveBeenCalledWith(createDto);
      expect(result.status).toBe(BookStatus.PUBLISHED);
    });
  });

  describe('update', () => {
    it('should update book status', async () => {
      const existingBook = {
        id: '123',
        title: 'Test Book',
        status: BookStatus.DRAFT,
      };

      const updateDto = { status: BookStatus.PUBLISHED };

      const updatedBook = {
        ...existingBook,
        ...updateDto,
      };

      mockBooksRepository.findOne.mockResolvedValue(existingBook);
      mockBooksRepository.save.mockResolvedValue(updatedBook);

      const result = await service.update('123', updateDto);

      expect(result.status).toBe(BookStatus.PUBLISHED);
    });

    it('should throw NotFoundException when book not found', async () => {
      mockBooksRepository.findOne.mockResolvedValue(null);

      await expect(service.update('nonexistent', {})).rejects.toThrow();
    });
  });

  describe('remove (archive)', () => {
    it('should archive book (soft delete)', async () => {
      const existingBook = {
        id: '123',
        title: 'Test Book',
        status: BookStatus.PUBLISHED,
      };

      const archivedBook = {
        ...existingBook,
        status: BookStatus.ARCHIVED,
      };

      mockBooksRepository.findOne.mockResolvedValue(existingBook);
      mockBooksRepository.save.mockResolvedValue(archivedBook);

      await service.remove('123');

      expect(mockBooksRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: BookStatus.ARCHIVED,
        }),
      );
    });

    it('should throw NotFoundException when book not found', async () => {
      mockBooksRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('nonexistent')).rejects.toThrow();
    });
  });
});
