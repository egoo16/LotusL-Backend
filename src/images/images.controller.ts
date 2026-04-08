import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ImagesService } from './images.service';
import { CreateImageDto } from './dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Get('listing/:listingId')
  findByListing(@Param('listingId') listingId: string) {
    return this.imagesService.findByListing(listingId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.imagesService.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() createImageDto: CreateImageDto) {
    return this.imagesService.create(createImageDto);
  }

  @Post('listing/:listingId/bulk')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  createMany(
    @Param('listingId') listingId: string,
    @Body() body: { urls: string[]; coverUrl?: string },
  ) {
    return this.imagesService.createMany(listingId, body.urls, body.coverUrl);
  }

  @Patch(':id/cover')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  setCover(@Param('listingId') listingId: string, @Param('id') id: string) {
    return this.imagesService.setCover(listingId, id);
  }

  @Patch('listing/:listingId/reorder')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  updateOrder(
    @Param('listingId') listingId: string,
    @Body() body: { imageIds: string[] },
  ) {
    return this.imagesService.updateOrder(listingId, body.imageIds);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.imagesService.remove(id);
  }

  @Delete('listing/:listingId')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  removeByListing(@Param('listingId') listingId: string) {
    return this.imagesService.removeByListing(listingId);
  }
}
