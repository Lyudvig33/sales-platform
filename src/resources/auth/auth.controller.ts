import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import {
  AccessTokenDto,
  RegisterDto,
  TokensResponseDto,
  RefreshTokenDto,
  LoginDto,
} from './dto';
import { ApiResponseType, TokenUser } from '@core/decorators';
import { UsersService } from '@resources/users';
import { Transactional } from 'typeorm-transactional';
import { ERROR_MESSAGES } from '@core/messages';
import { AuthGuard } from '@nestjs/passport';
import { IGoogleUser, IFacebookUser } from '@core/models';

@Controller('auth')
@ApiTags('Auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponseType(ApiCreatedResponse, AccessTokenDto)
  @Transactional()
  async register(@Body() registerDto: RegisterDto): Promise<AccessTokenDto> {
    let user = await this.usersService.findByEmail(registerDto.email);
    if (user) {
      throw new BadRequestException(ERROR_MESSAGES.AUTH_USER_ALREADY_EXISTS);
    } else {
      user = await this.usersService.create(registerDto);
    }

    const tokensResponse = await this.authService.createTokensResponse({
      id: user.id,
    });

    return {
      id: user.id,
      accessToken: tokensResponse.accessToken,
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiResponseType(ApiOkResponse, TokensResponseDto)
  @Transactional()
  async refreshTokens(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<TokensResponseDto> {
    const user = await this.authService.verifyRefreshToken(refreshTokenDto);

    return this.authService.createTokensResponse({
      id: user.id,
    });
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponseType(ApiOkResponse, TokensResponseDto)
  @Transactional()
  async login(@Body() loginDto: LoginDto): Promise<TokensResponseDto> {
    return this.authService.login(loginDto);
  }

  @Post('google')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Login with Google OAuth' })
  @ApiResponseType(ApiOkResponse, TokensResponseDto)
  @Transactional()
  async googleLogin(
    @TokenUser() user: IGoogleUser,
  ): Promise<TokensResponseDto> {
    return this.authService.googleLogin(user);
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Initiate Google OAuth flow' })
  @ApiOkResponse({ description: 'Redirects to Google OAuth' })
  async googleAuth() {
    // This will redirect to Google OAuth
    // The Passport Google strategy handles the redirect
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  @ApiOperation({ summary: 'Google OAuth callback' })
  @ApiOkResponse({ description: 'OAuth successful, returns tokens' })
  async googleAuthRedirect(@TokenUser() user: IGoogleUser) {
    try {
      const tokens = await this.authService.googleLogin(user);
      return {
        message: 'Google OAuth successful',
        ...tokens,
      };
    } catch (error) {
      throw new BadRequestException(
        ERROR_MESSAGES.GOOGLE_OAUTH_FAILED + error.message,
      );
    }
  }

  @Post('facebook')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('facebook'))
  @ApiOperation({ summary: 'Login with Facebook OAuth' })
  @ApiResponseType(ApiOkResponse, TokensResponseDto)
  @Transactional()
  async facebookLogin(
    @TokenUser() user: IFacebookUser,
  ): Promise<TokensResponseDto> {
    return this.authService.facebookLogin(user);
  }

  @Get('facebook')
  @UseGuards(AuthGuard('facebook'))
  @ApiOperation({ summary: 'Initiate Facebook OAuth flow' })
  @ApiOkResponse({ description: 'Redirects to Facebook OAuth' })
  async facebookAuth() {
    // This will redirect to Facebook OAuth
    // The Passport Facebook strategy handles the redirect
  }

  @Get('facebook/callback')
  @UseGuards(AuthGuard('facebook'))
  @ApiOperation({ summary: 'Facebook OAuth callback' })
  @ApiOkResponse({ description: 'OAuth successful, returns tokens' })
  async facebookAuthRedirect(@TokenUser() user: IFacebookUser) {
    try {
      const tokens = await this.authService.facebookLogin(user);
      return {
        message: 'Facebook OAuth successful',
        ...tokens,
      };
    } catch (error) {
      throw new BadRequestException(
        ERROR_MESSAGES.FACEBOOK_OAUTH_FAILED + error.message,
      );
    }
  }
}
