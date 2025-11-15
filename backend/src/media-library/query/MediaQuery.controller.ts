import { JwtGuard } from '@iam/infrastructure/http/guards/JWT.guard';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { MediaQueryService } from './MediaQuery.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { KCUser } from '@iam/infrastructure/http/decorators/KCUser.decorator';
import { MediaQueryResponseDto } from './dto/MediaQueryResponseDto';

@ApiTags('Media Query')
@Controller('media-query')
@UseGuards(JwtGuard)
@ApiBearerAuth()
export class MediaQueryController {
  constructor(private readonly mediaQueryService: MediaQueryService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all media items accessible by the current user',
    description:
      'Returns both owned media items and media items shared with the user. Includes presigned URLs valid for 15 minutes.',
  })
  @ApiResponse({
    status: 200,
    description: 'Media items retrieved successfully',
    type: [MediaQueryResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMedia(@KCUser() user): Promise<MediaQueryResponseDto[]> {
    const userId = user.id;
    const results = await this.mediaQueryService.getMediaForUser(userId);
    return results.map((result) => new MediaQueryResponseDto(result));
  }

  @Get('my-media')
  @ApiOperation({
    summary: 'Get all media items owned by the current user',
    description:
      'Returns only media items that the current user owns. Includes presigned URLs valid for 15 minutes.',
  })
  @ApiResponse({
    status: 200,
    description: 'Owned media items retrieved successfully',
    type: [MediaQueryResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMyMedia(@KCUser() user): Promise<MediaQueryResponseDto[]> {
    const userId = user.id;
    const results = await this.mediaQueryService.getOwnedMedia(userId);
    return results.map((result) => new MediaQueryResponseDto(result));
  }

  @Get('shared-with-me')
  @ApiOperation({
    summary: 'Get all media items shared with the current user',
    description:
      'Returns only media items that other users have shared with the current user. Includes presigned URLs valid for 15 minutes.',
  })
  @ApiResponse({
    status: 200,
    description: 'Shared media items retrieved successfully',
    type: [MediaQueryResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getSharedWithMe(@KCUser() user): Promise<MediaQueryResponseDto[]> {
    const userId = user.id;
    const results = await this.mediaQueryService.getSharedWithMe(userId);
    return results.map((result) => new MediaQueryResponseDto(result));
  }

  @Get('shared-by-me')
  @ApiOperation({
    summary: 'Get all media items shared by the current user',
    description:
      'Returns only media items that the current user has shared with others. Includes presigned URLs valid for 15 minutes.',
  })
  @ApiResponse({
    status: 200,
    description: 'Media items shared by user retrieved successfully',
    type: [MediaQueryResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getSharedByMe(@KCUser() user): Promise<MediaQueryResponseDto[]> {
    const userId = user.id;
    const results = await this.mediaQueryService.getSharedByMe(userId);
    return results.map((result) => new MediaQueryResponseDto(result));
  }
}
