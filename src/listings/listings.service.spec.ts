import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListingsService } from './listings.service';
import { BookListing, ListingStatus } from '../books/entities';
import { CreateListingDto, ListingQueryDto } from './dto';

describe('ListingsService', () => {
  let service: ListingsService;
  let repository: Repository<BookListing>;

  const mockRepository = {
    createQueryBuilder: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListingsService,
        {
          provide: getRepositoryToken(BookListing),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ListingsService>(ListingsService);
    repository = module.get<Repository<BookListing>>(getRepositoryToken(BookListing));

    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return only PUBLISHED listings', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await service.findAll({} as ListingQueryDto);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'listing.status = :status',
        { status: ListingStatus.PUBLISHED },
      );
    });

    it('should filter by condition (NEW/USED)', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await service.findAll({ condition: 'NEW' } as ListingQueryDto);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'listing.condition = :condition',
        { condition: 'NEW' },
      );
    });

    it('should filter by price range', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await service.findAll({ minPrice: '10', maxPrice: '100' } as unknown as ListingQueryDto);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'listing.price >= :minPrice',
        { minPrice: '10' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'listing.price <= :maxPrice',
        { maxPrice: '100' },
      );
    });

    it('should filter by availability (stock > 0)', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await service.findAll({} as ListingQueryDto);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('listing.stock > 0');
    });
  });

  describe('isAvailable', () => {
    it('should return true when stock > 0 AND status = PUBLISHED', () => {
      const listing = {
        stock: 5,
        status: ListingStatus.PUBLISHED,
      } as BookListing;

      expect(service.isAvailable(listing)).toBe(true);
    });

    it('should return false when stock = 0', () => {
      const listing = {
        stock: 0,
        status: ListingStatus.PUBLISHED,
      } as BookListing;

      expect(service.isAvailable(listing)).toBe(false);
    });

    it('should return false when status != PUBLISHED', () => {
      const listing = {
        stock: 5,
        status: ListingStatus.DRAFT,
      } as BookListing;

      expect(service.isAvailable(listing)).toBe(false);
    });

    it('should return false when status = SOLD_OUT', () => {
      const listing = {
        stock: 5,
        status: ListingStatus.SOLD_OUT,
      } as BookListing;

      expect(service.isAvailable(listing)).toBe(false);
    });
  });

  describe('decrementStock', () => {
    it('should decrement stock and set SOLD_OUT when stock reaches 0', async () => {
      const listing = {
        id: '123',
        stock: 1,
        status: ListingStatus.PUBLISHED,
      };

      mockRepository.findOne.mockResolvedValue(listing);
      mockRepository.save.mockResolvedValue({
        ...listing,
        stock: 0,
        status: ListingStatus.SOLD_OUT,
      });

      const result = await service.decrementStock('123', 1);

      expect(result.stock).toBe(0);
      expect(result.status).toBe(ListingStatus.SOLD_OUT);
    });

    it('should decrement stock without changing status when stock > 0', async () => {
      const listing = {
        id: '123',
        stock: 5,
        status: ListingStatus.PUBLISHED,
      };

      mockRepository.findOne.mockResolvedValue(listing);
      mockRepository.save.mockResolvedValue({
        ...listing,
        stock: 4,
      });

      const result = await service.decrementStock('123', 1);

      expect(result.stock).toBe(4);
      expect(result.status).toBe(ListingStatus.PUBLISHED);
    });

    it('should throw NotFoundException when listing not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.decrementStock('nonexistent', 1)).rejects.toThrow();
    });
  });

  describe('incrementStock', () => {
    it('should increment stock and revert to PUBLISHED when was SOLD_OUT', async () => {
      const listing = {
        id: '123',
        stock: 0,
        status: ListingStatus.SOLD_OUT,
      };

      mockRepository.findOne.mockResolvedValue(listing);
      mockRepository.save.mockResolvedValue({
        ...listing,
        stock: 1,
        status: ListingStatus.PUBLISHED,
      });

      const result = await service.incrementStock('123', 1);

      expect(result.stock).toBe(1);
      expect(result.status).toBe(ListingStatus.PUBLISHED);
    });

    it('should increment stock without changing status when not SOLD_OUT', async () => {
      const listing = {
        id: '123',
        stock: 3,
        status: ListingStatus.PUBLISHED,
      };

      mockRepository.findOne.mockResolvedValue(listing);
      mockRepository.save.mockResolvedValue({
        ...listing,
        stock: 4,
      });

      const result = await service.incrementStock('123', 1);

      expect(result.stock).toBe(4);
      expect(result.status).toBe(ListingStatus.PUBLISHED);
    });

    it('should throw NotFoundException when listing not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.incrementStock('nonexistent', 1)).rejects.toThrow();
    });
  });
});
