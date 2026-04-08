import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../books/entities';
import { CreateCategoryDto, UpdateCategoryDto } from './dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async create(dto: CreateCategoryDto): Promise<Category> {
    // Check if category with same name or slug exists
    const existing = await this.categoriesRepository.findOne({
      where: [{ name: dto.name }, { slug: dto.slug }],
    });

    if (existing) {
      throw new ConflictException('Category with this name or slug already exists');
    }

    const category = this.categoriesRepository.create(dto);
    return this.categoriesRepository.save(category);
  }

  async findAll(activeOnly: boolean = true): Promise<Category[]> {
    const where = activeOnly ? { isActive: true } : {};
    return this.categoriesRepository.find({
      where,
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoriesRepository.findOne({
      where: { id },
      relations: ['books'],
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async findBySlug(slug: string): Promise<Category> {
    const category = await this.categoriesRepository.findOne({
      where: { slug },
      relations: ['books'],
    });

    if (!category) {
      throw new NotFoundException(`Category with slug ${slug} not found`);
    }

    return category;
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);

    // Check for conflicts if name or slug is being updated
    if (dto.name || dto.slug) {
      const conflict = await this.categoriesRepository
        .createQueryBuilder('category')
        .where('category.id != :id', { id })
        .andWhere(
          '(:name IS NOT NULL AND category.name = :name) OR (:slug IS NOT NULL AND category.slug = :slug)',
          { name: dto.name, slug: dto.slug },
        )
        .getOne();

      if (conflict) {
        throw new ConflictException('Category with this name or slug already exists');
      }
    }

    Object.assign(category, dto);
    return this.categoriesRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOne(id);

    // Check if category has books
    if (category.books && category.books.length > 0) {
      throw new ConflictException(
        `Cannot delete category with ${category.books.length} associated books. Remove books from category first.`,
      );
    }

    await this.categoriesRepository.remove(category);
  }

  async seedDefaultCategories(): Promise<void> {
    const defaultCategories = [
      { name: 'Ficción', slug: 'ficcion' },
      { name: 'No Ficción', slug: 'no-ficcion' },
      { name: 'Ciencia Ficción', slug: 'ciencia-ficcion' },
      { name: 'Fantasía', slug: 'fantasia' },
      { name: 'Misterio', slug: 'misterio' },
      { name: 'Romance', slug: 'romance' },
      { name: 'Thriller', slug: 'thriller' },
      { name: 'Biografía', slug: 'biografia' },
      { name: 'Historia', slug: 'historia' },
      { name: 'Autoayuda', slug: 'autoayuda' },
      { name: 'Negocios', slug: 'negocios' },
      { name: 'Infantil', slug: 'infantil' },
      { name: 'Juvenil', slug: 'juvenil' },
      { name: 'Poesía', slug: 'poesia' },
      { name: 'Arte', slug: 'arte' },
    ];

    for (const cat of defaultCategories) {
      const existing = await this.categoriesRepository.findOne({
        where: { slug: cat.slug },
      });

      if (!existing) {
        await this.categoriesRepository.save(this.categoriesRepository.create(cat));
      }
    }
  }
}
