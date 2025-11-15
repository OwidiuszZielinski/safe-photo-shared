import { JwtGuard } from '@iam/infrastructure/http/guards/JWT.guard';
import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  BadRequestException,
  UploadedFiles,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { MediaLibraryService } from '../application/MediaLibrary.service';
import { MediaItemResponseDto } from './dto/response/MediaItemResponseDto';
import { UpdateMediaItemDto } from './dto/request/UpdateMediaItemDto';
import { AddTagDto } from './dto/request/AddTagDto';
import { RemoveTagDto } from './dto/request/RemoveTagDto';
import { SharedMediaItemResponseDto } from './dto/response/SharedMediaItemResponseDto';
import { ShareMediaItemDto } from './dto/request/ShareMediaItemDto';
import { KCUser } from '@iam/infrastructure/http/decorators/KCUser.decorator';
import { User } from '@iam/domain/User';
import { FileUploadInterceptor } from '../infrastructure/http/interceptors/file-upload.interceptor';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB

@ApiTags('Media Library')
@Controller('media-library')
@UseGuards(JwtGuard)
@ApiBearerAuth()
export class MediaLibraryController {
  constructor(private readonly mediaLibraryService: MediaLibraryService) {}

  @Post('upload')
  @FileUploadInterceptor({ maxSize: MAX_FILE_BYTES, multiple: true })
  @ApiOperation({ description: 'Upload one or more files' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: { type: 'array', items: { type: 'string', format: 'binary' } },
      },
      required: ['files'],
    },
  })
  async uploadMultiple(
    @KCUser() user: User,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!files || !files.length) {
      throw new BadRequestException('No files sent');
    }

    const createdItems = await Promise.all(
      files.map(async (file) => {
        const stored = await this.mediaLibraryService.uploadAndCreate(
          user,
          file,
        );
        return {
          id: stored.id,
          title: stored.title,
          mimetype: stored.file?.mimetype,
          size: stored.file?.size,
          key: stored.file?.id,
        };
      }),
    );

    return createdItems;
  }

  @Get('items/:id')
  @ApiOperation({ summary: 'Get a media library item by ID' })
  @ApiParam({ name: 'id', description: 'Media item ID' })
  @ApiResponse({
    status: 200,
    description: 'Media item found',
    type: MediaItemResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Media item not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMediaItemById(
    @KCUser() user: User,

    @Param('id') id: string,
  ): Promise<MediaItemResponseDto> {
    const item = await this.mediaLibraryService.getMediaItemById(user, id);

    if (!item) {
      throw new Error('Media item not found');
    }

    return new MediaItemResponseDto(item);
  }

  @Patch('items/:id')
  @ApiOperation({ summary: 'Update a media library item' })
  @ApiParam({ name: 'id', description: 'Media item ID' })
  @ApiResponse({
    status: 200,
    description: 'Media item updated successfully',
    type: MediaItemResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Media item not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateMediaItem(
    @KCUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateMediaItemDto,
  ): Promise<MediaItemResponseDto> {
    const item = await this.mediaLibraryService.updateMediaItem(id, user, dto);
    return new MediaItemResponseDto(item);
  }

  @Delete('items/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a media library item (soft delete)' })
  @ApiParam({ name: 'id', description: 'Media item ID' })
  @ApiResponse({ status: 204, description: 'Media item deleted successfully' })
  @ApiResponse({ status: 404, description: 'Media item not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async deleteMediaItem(
    @Request() req,
    @Param('id') id: string,
  ): Promise<void> {
    await this.mediaLibraryService.deleteMediaItem(id, req.user.id);
  }

  @Post('items/:id/tags')
  @ApiOperation({ summary: 'Add a tag to a media library item' })
  @ApiParam({ name: 'id', description: 'Media item ID' })
  @ApiResponse({
    status: 200,
    description: 'Tag added successfully',
    type: MediaItemResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Media item not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async addTag(
    @KCUser() user: User,
    @Param('id') id: string,
    @Body() dto: AddTagDto,
  ): Promise<MediaItemResponseDto> {
    const item = await this.mediaLibraryService.addTagToMediaItem(
      id,
      user,
      dto.tag,
    );
    return new MediaItemResponseDto(item);
  }

  @Delete('items/:id/tags')
  @ApiOperation({ summary: 'Remove a tag from a media library item' })
  @ApiParam({ name: 'id', description: 'Media item ID' })
  @ApiResponse({
    status: 200,
    description: 'Tag removed successfully',
    type: MediaItemResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Media item not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async removeTag(
    @KCUser() user: User,
    @Param('id') id: string,
    @Body() dto: RemoveTagDto,
  ): Promise<MediaItemResponseDto> {
    const item = await this.mediaLibraryService.removeTagFromMediaItem(
      id,
      user,
      dto.tag,
    );
    return new MediaItemResponseDto(item);
  }

  @Post('items/:id/share')
  @ApiOperation({ summary: 'Share a media library item with another user' })
  @ApiResponse({
    status: 201,
    description: 'Media item shared successfully',
    type: SharedMediaItemResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Media item not found' })
  @ApiResponse({ status: 400, description: 'Media item already shared' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async shareMediaItem(
    @KCUser() user: User,
    @Param('id') id: string,
    @Body() dto: ShareMediaItemDto,
  ): Promise<SharedMediaItemResponseDto> {
    const sharedItem = await this.mediaLibraryService.shareMediaItem(user, {
      mediaItemId: id,
      sharedWithUserId: dto.sharedWithUserId,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
    });
    return new SharedMediaItemResponseDto(sharedItem);
  }
}
