import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Image, ImageType } from '../books/entities';
import { CreateImageDto } from './dto';

@Injectable()
export class ImagesService {
  constructor(
    @InjectRepository(Image)
    private imagesRepository: Repository<Image>,
  ) {}

  async create(dto: CreateImageDto): Promise<Image> {
    // If this is a cover image, ensure it's the only one
    if (dto.type === ImageType.COVER) {
      await this.imagesRepository.update(
        { listingId: dto.listingId, type: ImageType.COVER },
        { type: ImageType.GALLERY },
      );
    }

    const image = this.imagesRepository.create(dto);
    return this.imagesRepository.save(image);
  }

  async createMany(listingId: string, urls: string[], coverUrl?: string): Promise<Image[]> {
    const images: Image[] = [];

    // Delete existing images for this listing
    await this.imagesRepository.delete({ listingId });

    // Create cover image first
    if (coverUrl) {
      const cover = this.imagesRepository.create({
        listingId,
        url: coverUrl,
        type: ImageType.COVER,
        displayOrder: 0,
      });
      images.push(await this.imagesRepository.save(cover));
    }

    // Create gallery images
    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      // Skip if this URL is the cover (already added)
      if (coverUrl && url === coverUrl) continue;

      const gallery = this.imagesRepository.create({
        listingId,
        url,
        type: ImageType.GALLERY,
        displayOrder: i + 1,
      });
      images.push(await this.imagesRepository.save(gallery));
    }

    return images;
  }

  async findByListing(listingId: string): Promise<Image[]> {
    return this.imagesRepository.find({
      where: { listingId },
      order: { displayOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Image> {
    const image = await this.imagesRepository.findOne({ where: { id } });

    if (!image) {
      throw new NotFoundException(`Image with ID ${id} not found`);
    }

    return image;
  }

  async remove(id: string): Promise<void> {
    const image = await this.findOne(id);
    await this.imagesRepository.remove(image);
  }

  async removeByListing(listingId: string): Promise<void> {
    await this.imagesRepository.delete({ listingId });
  }

  async updateOrder(listingId: string, imageIds: string[]): Promise<Image[]> {
    const images = await this.findByListing(listingId);
    
    for (let i = 0; i < imageIds.length; i++) {
      const image = images.find(img => img.id === imageIds[i]);
      if (image) {
        image.displayOrder = i;
        await this.imagesRepository.save(image);
      }
    }

    return this.findByListing(listingId);
  }

  async setCover(listingId: string, imageId: string): Promise<Image> {
    const image = await this.findOne(imageId);

    if (image.listingId !== listingId) {
      throw new BadRequestException('Image does not belong to this listing');
    }

    // Remove cover status from other images
    await this.imagesRepository.update(
      { listingId, type: ImageType.COVER },
      { type: ImageType.GALLERY },
    );

    // Set this image as cover
    image.type = ImageType.COVER;
    image.displayOrder = 0;
    
    return this.imagesRepository.save(image);
  }
}
