// MediaQueryController.ts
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
}
