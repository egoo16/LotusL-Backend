import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem, BookListing, ListingStatus } from '../books/entities';
import { AddToCartDto, UpdateCartItemDto } from './dto';
import { ListingsService } from '../listings/listings.service';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private cartItemsRepository: Repository<CartItem>,
    @InjectRepository(BookListing)
    private listingsRepository: Repository<BookListing>,
    @Inject(forwardRef(() => ListingsService))
    private listingsService: ListingsService,
  ) {}

  async getCart(userId: string): Promise<CartItem[]> {
    return this.cartItemsRepository.find({
      where: { userId },
      relations: ['listing', 'listing.book'],
      order: { createdAt: 'DESC' },
    });
  }

  async addItem(userId: string, dto: AddToCartDto): Promise<CartItem> {
    // Validate listing exists and is available
    const listing = await this.listingsRepository.findOne({
      where: { id: dto.listingId },
    });

    if (!listing) {
      throw new NotFoundException(`Listing con ID ${dto.listingId} no encontrado`);
    }

    // Check availability
    if (!this.isAvailable(listing)) {
      throw new BadRequestException('El listing no está disponible para compra');
    }

    // Validate requested quantity
    const quantity = dto.quantity || 1;
    if (quantity > listing.stock) {
      throw new BadRequestException(
        `Cantidad solicitada (${quantity}) excede el stock disponible (${listing.stock})`,
      );
    }

    // Check if item already exists in cart
    const existingItem = await this.cartItemsRepository.findOne({
      where: { userId, listingId: dto.listingId },
      relations: ['listing'],
    });

    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > listing.stock) {
        throw new BadRequestException(
          `Cantidad total (${newQuantity}) excede el stock disponible (${listing.stock})`,
        );
      }
      existingItem.quantity = newQuantity;
      
      // Decrement stock for the additional quantity
      await this.listingsService.decrementStock(dto.listingId, quantity);
      
      return this.cartItemsRepository.save(existingItem);
    }

    // Create new cart item
    const cartItem = this.cartItemsRepository.create({
      userId,
      listingId: dto.listingId,
      quantity,
    });

    const savedCartItem = await this.cartItemsRepository.save(cartItem);
    
    // Decrement stock when adding new item to cart
    await this.listingsService.decrementStock(dto.listingId, quantity);
    
    return savedCartItem;
  }

  async updateItem(userId: string, itemId: string, dto: UpdateCartItemDto): Promise<CartItem> {
    const cartItem = await this.cartItemsRepository.findOne({
      where: { id: itemId, userId },
      relations: ['listing'],
    });

    if (!cartItem) {
      throw new NotFoundException(`Item en carrito con ID ${itemId} no encontrado`);
    }

    // Validate quantity against stock
    if (dto.quantity > cartItem.listing.stock) {
      throw new BadRequestException(
        `Cantidad solicitada (${dto.quantity}) excede el stock disponible (${cartItem.listing.stock})`,
      );
    }

    const quantityDiff = dto.quantity - cartItem.quantity;
    
    // Adjust stock based on quantity change
    if (quantityDiff > 0) {
      // Increasing quantity - decrement stock
      await this.listingsService.decrementStock(cartItem.listingId, quantityDiff);
    } else if (quantityDiff < 0) {
      // Decreasing quantity - increment stock
      await this.listingsService.incrementStock(cartItem.listingId, Math.abs(quantityDiff));
    }
    
    cartItem.quantity = dto.quantity;
    return this.cartItemsRepository.save(cartItem);
  }

  async removeItem(userId: string, itemId: string): Promise<void> {
    const cartItem = await this.cartItemsRepository.findOne({
      where: { id: itemId, userId },
    });

    if (!cartItem) {
      throw new NotFoundException(`Item en carrito con ID ${itemId} no encontrado`);
    }

    // Increment stock when item is removed from cart
    await this.listingsService.incrementStock(cartItem.listingId, cartItem.quantity);
    
    await this.cartItemsRepository.remove(cartItem);
  }

  async clearCart(userId: string): Promise<void> {
    // Get all cart items to restore stock
    const cartItems = await this.cartItemsRepository.find({
      where: { userId },
    });

    // Restore stock for each item
    for (const item of cartItems) {
      await this.listingsService.incrementStock(item.listingId, item.quantity);
    }

    await this.cartItemsRepository.delete({ userId });
  }

  async getCartCount(userId: string): Promise<number> {
    return this.cartItemsRepository.count({ where: { userId } });
  }

  private isAvailable(listing: BookListing): boolean {
    return listing.stock > 0 && listing.status === ListingStatus.PUBLISHED;
  }
}
