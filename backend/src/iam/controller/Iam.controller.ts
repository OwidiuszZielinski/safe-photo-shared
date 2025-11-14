import { User } from '@iam/domain/User';
import { KCUser } from '@iam/infrastructure/http/decorators/KCUser.decorator';
import { JwtGuard } from '@iam/infrastructure/http/guards/JWT.guard';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { UserResponseDto } from './dto/UserResponse.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@Controller()
@UseGuards(JwtGuard)
@ApiBearerAuth()
export class IamController {
  @Get('@me')
  @ApiOperation({ description: 'Gets current user profile' })
  async getMe(@KCUser() user: User) {
    return new UserResponseDto(user);
  }
}
