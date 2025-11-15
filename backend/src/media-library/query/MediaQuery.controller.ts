import { JwtGuard } from '@iam/infrastructure/http/guards/JWT.guard';
import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { MediaQueryResult, MediaQueryService } from './MediaQuery.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { KCUser } from '@iam/infrastructure/http/decorators/KCUser.decorator';

@Controller('media-query')
@UseGuards(JwtGuard)
@ApiBearerAuth()
export class MediaQueryController {
  constructor(private readonly mediaQueryService: MediaQueryService) {}

  @Get()
  async getMedia(@KCUser() user): Promise<MediaQueryResult[]> {
    const userId = user.id;
    return this.mediaQueryService.getMediaForUser(userId);
  }
}
