import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '@core/guards';
import { ITokenPayload } from '@core/models';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ApiResponseType, TokenUser } from '@core/decorators';
import { User } from '@core/entities';
import { UpdateProfileDto } from './dto';

@Controller('users')
@ApiTags('Users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponseType(ApiOkResponse, User)
  @ApiBearerAuth()
  async getProfile(@TokenUser() user: ITokenPayload): Promise<User> {
    const userProfile = await this.usersService.getProfile(user.id);
    return userProfile;
  }

  @Put('me')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponseType(ApiOkResponse, User)
  @ApiBearerAuth()
  async updateProfile(
    @TokenUser() user: ITokenPayload,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<User> {
    return this.usersService.updateProfile(user.id, updateProfileDto);
  }
}
