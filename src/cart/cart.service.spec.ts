import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartItem, BookListing, ListingStatus } from '../books/entities';
import { AddToCartDto, UpdateCartItemDto } from './dto';
import { ListingsService } from '../listings/listings.service';

describe('CartService', () => {
  let service: CartService;
  let cartItemsRepository: Repository<CartItem>;
  let listingsRepository: Repository<BookListing>;
  let listingsService: ListingsService;

  const mockCartItemsRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  };

  const mockListingsRepository = {
    findOne: jest.fn(),
  };

  const mockListingsService = {
    decrementStock: jest.fn(),
    incrementStock: jest.fn(),
    findOne: jest.fn(),
    isAvailable: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        {
          provide: getRepositoryToken(CartItem),
          useValue: mockCartItemsRepository,
        },
        {
          provide: getRepositoryToken(BookListing),
          useValue: mockListingsRepository,
        },
        {
          provide: ListingsService,
          useValue: mockListingsService,
        },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
    cartItemsRepository = module.get<Repository<CartItem>>(getRepositoryToken(CartItem));
    listingsRepository = module.get<Repository<BookListing>>(getRepositoryToken(BookListing));
    listingsService = module.get<ListingsService>(ListingsService);

    jest.clearAllMocks();
  });

  describe('addItem', () => {
    const userId = 'user-123';
    const dto: AddToCartDto = { listingId: 'listing-123', quantity: 1 };

    it('should throw error when listing not found', async () => {
      mockListingsRepository.findOne.mockResolvedValue(null);

      await expect(service.addItem(userId, dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw error when listing is out of stock', async () => {
      const listing = {
        id: 'listing-123',
        stock: 0,
        status: ListingStatus.PUBLISHED,
      };

      mockListingsRepository.findOne.mockResolvedValue(listing);

      await expect(service.addItem(userId, dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw error when listing status is not PUBLISHED', async () => {
      const listing = {
        id: 'listing-123',
        stock: 5,
        status: ListingStatus.DRAFT,
      };

      mockListingsRepository.findOne.mockResolvedValue(listing);

      await expect(service.addItem(userId, dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw error when quantity exceeds stock', async () => {
      const listing = {
        id: 'listing-123',
        stock: 2,
        status: ListingStatus.PUBLISHED,
      };

      mockListingsRepository.findOne.mockResolvedValue(listing);

      const dtoWithExcessQty: AddToCartDto = { listingId: 'listing-123', quantity: 5 };

      await expect(service.addItem(userId, dtoWithExcessQty)).rejects.toThrow(BadRequestException);
    });

    it('should succeed with valid listing and quantity', async () => {
      const listing = {
        id: 'listing-123',
        stock: 5,
        status: ListingStatus.PUBLISHED,
      };

      const cartItem = {
        id: 'cart-item-123',
        userId,
        listingId: 'listing-123',
        quantity: 1,
      };

      mockListingsRepository.findOne.mockResolvedValue(listing);
      mockCartItemsRepository.findOne.mockResolvedValue(null);
      mockCartItemsRepository.create.mockReturnValue(cartItem);
      mockCartItemsRepository.save.mockResolvedValue(cartItem);

      const result = await service.addItem(userId, dto);

      expect(result).toEqual(cartItem);
    });

    it('should update quantity if item already in cart', async () => {
      const listing = {
        id: 'listing-123',
        stock: 10,
        status: ListingStatus.PUBLISHED,
      };

      const existingItem = {
        id: 'cart-item-123',
        userId,
        listingId: 'listing-123',
        quantity: 2,
      };

      const updatedItem = {
        ...existingItem,
        quantity: 3,
      };

      mockListingsRepository.findOne.mockResolvedValue(listing);
      mockCartItemsRepository.findOne.mockResolvedValue(existingItem);
      mockCartItemsRepository.save.mockResolvedValue(updatedItem);

      const result = await service.addItem(userId, dto);

      expect(result.quantity).toBe(3);
    });

    it('should throw error when total quantity exceeds stock', async () => {
      const listing = {
        id: 'listing-123',
        stock: 3,
        status: ListingStatus.PUBLISHED,
      };

      const existingItem = {
        id: 'cart-item-123',
        userId,
        listingId: 'listing-123',
        quantity: 2,
        listing,
      };

      const dtoWithExcessQty: AddToCartDto = { listingId: 'listing-123', quantity: 2 };

      mockListingsRepository.findOne.mockResolvedValue(listing);
      mockCartItemsRepository.findOne.mockResolvedValue(existingItem);

      // Adding 2 more would give total of 4, but stock is 3
      await expect(service.addItem(userId, dtoWithExcessQty)).rejects.toThrow(BadRequestException);
    });
  });

  describe('updateItem', () => {
    const userId = 'user-123';
    const itemId = 'cart-item-123';

    it('should throw error when item not found', async () => {
      mockCartItemsRepository.findOne.mockResolvedValue(null);

      await expect(service.updateItem(userId, itemId, { quantity: 5 })).rejects.toThrow(NotFoundException);
    });

    it('should throw error when quantity exceeds stock', async () => {
      const cartItem = {
        id: itemId,
        userId,
        quantity: 1,
        listing: {
          id: 'listing-123',
          stock: 3,
        },
      };

      mockCartItemsRepository.findOne.mockResolvedValue(cartItem);

      await expect(service.updateItem(userId, itemId, { quantity: 10 })).rejects.toThrow(BadRequestException);
    });

    it('should update item quantity', async () => {
      const cartItem = {
        id: itemId,
        userId,
        quantity: 1,
        listing: {
          id: 'listing-123',
          stock: 10,
        },
      };

      const updatedItem = {
        ...cartItem,
        quantity: 5,
      };

      mockCartItemsRepository.findOne.mockResolvedValue(cartItem);
      mockCartItemsRepository.save.mockResolvedValue(updatedItem);

      const result = await service.updateItem(userId, itemId, { quantity: 5 });

      expect(result.quantity).toBe(5);
    });
  });

  describe('removeItem', () => {
    const userId = 'user-123';
    const itemId = 'cart-item-123';

    it('should throw error when item not found', async () => {
      mockCartItemsRepository.findOne.mockResolvedValue(null);

      await expect(service.removeItem(userId, itemId)).rejects.toThrow(NotFoundException);
    });

    it('should remove item from cart', async () => {
      const cartItem = {
        id: itemId,
        userId,
      };

      mockCartItemsRepository.findOne.mockResolvedValue(cartItem);

      await service.removeItem(userId, itemId);

      expect(mockCartItemsRepository.remove).toHaveBeenCalledWith(cartItem);
    });
  });

  describe('getCartCount', () => {
    it('should return correct count', async () => {
      mockCartItemsRepository.count.mockResolvedValue(5);

      const result = await service.getCartCount('user-123');

      expect(result).toBe(5);
      expect(mockCartItemsRepository.count).toHaveBeenCalledWith({ where: { userId: 'user-123' } });
    });
  });
});
