import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { IGoogleUser } from '@core/models';
import { ERROR_MESSAGES } from '@core/messages';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUsersService = {
    findByGoogleId: jest.fn(),
    findByEmail: jest.fn(),
    createFromGoogle: jest.fn(),
    updateProfile: jest.fn(),
    revokeAllUserRefreshTokens: jest.fn().mockResolvedValue(undefined),
    createRefreshToken: jest.fn().mockResolvedValue(undefined),
    findByFacebookId: jest.fn(),
    createFromFacebook: jest.fn(),
    validateUser: jest.fn(),
    findRefreshToken: jest.fn(),
    findById: jest.fn(),
    revokeRefreshToken: jest.fn(),
  };

  const mockJwtService = {
    signAsync: jest.fn(),
    verify: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue({
      secret: 'test-secret',
      expiresIn: '15m',
      refreshSecret: 'test-refresh-secret',
      refreshExpiresIn: '7d',
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('googleLogin', () => {
    it('should create tokens for existing Google user', async () => {
      const googleUser: IGoogleUser = {
        email: 'test@example.com',
        name: 'Test User',
        profilePictureUrl: 'https://example.com/photo.jpg',
        googleId: 'google123',
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      };

      const existingUser = {
        id: 'user123',
        email: 'test@example.com',
        name: 'Test User',
        googleId: 'google123',
      };

      mockUsersService.findByGoogleId.mockResolvedValue(existingUser);
      mockJwtService.signAsync.mockResolvedValue('mock-token');

      const result = await service.googleLogin(googleUser);

      expect(result).toHaveProperty('id', 'user123');
      expect(result).toHaveProperty('accessToken', 'mock-token');
      expect(result).toHaveProperty('refreshToken', 'mock-token');
      expect(mockUsersService.findByGoogleId).toHaveBeenCalledWith('google123');
    });

    it('should create new user for Google login', async () => {
      const googleUser: IGoogleUser = {
        email: 'new@example.com',
        name: 'New User',
        profilePictureUrl: 'https://example.com/new.jpg',
        googleId: 'google456',
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      };

      const newUser = {
        id: 'user456',
        email: 'new@example.com',
        name: 'New User',
        googleId: 'google456',
      };

      mockUsersService.findByGoogleId.mockResolvedValue(null);
      mockUsersService.findByEmail.mockResolvedValue(null);
      mockUsersService.createFromGoogle.mockResolvedValue(newUser);
      mockJwtService.signAsync.mockResolvedValue('mock-token');

      const result = await service.googleLogin(googleUser);

      expect(result).toHaveProperty('id', 'user456');
      expect(mockUsersService.createFromGoogle).toHaveBeenCalledWith(
        googleUser,
      );
    });
  });

  describe('facebookLogin', () => {
    it('should create tokens for existing Facebook user', async () => {
      const facebookUser = {
        email: 'fbtest@example.com',
        name: 'FB Test User',
        profilePictureUrl: 'https://example.com/fbphoto.jpg',
        facebookId: 'fb123',
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      };

      const existingUser = {
        id: 'userFb123',
        email: 'fbtest@example.com',
        name: 'FB Test User',
        facebookId: 'fb123',
      };

      mockUsersService.findByFacebookId = jest
        .fn()
        .mockResolvedValue(existingUser);
      mockJwtService.signAsync.mockResolvedValue('mock-token');

      const result = await service.facebookLogin(facebookUser as any);

      expect(result).toHaveProperty('id', 'userFb123');
      expect(result).toHaveProperty('accessToken', 'mock-token');
      expect(result).toHaveProperty('refreshToken', 'mock-token');
      expect(mockUsersService.findByFacebookId).toHaveBeenCalledWith('fb123');
    });

    it('should create new user for Facebook login', async () => {
      const facebookUser = {
        email: 'fbnew@example.com',
        name: 'FB New User',
        profilePictureUrl: 'https://example.com/fbnew.jpg',
        facebookId: 'fb456',
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      };

      const newUser = {
        id: 'userFb456',
        email: 'fbnew@example.com',
        name: 'FB New User',
        facebookId: 'fb456',
      };

      mockUsersService.findByFacebookId = jest.fn().mockResolvedValue(null);
      mockUsersService.findByEmail.mockResolvedValue(null);
      mockUsersService.createFromFacebook = jest
        .fn()
        .mockResolvedValue(newUser);
      mockJwtService.signAsync.mockResolvedValue('mock-token');

      const result = await service.facebookLogin(facebookUser as any);

      expect(result).toHaveProperty('id', 'userFb456');
      expect(mockUsersService.createFromFacebook).toHaveBeenCalledWith(
        facebookUser,
      );
    });
  });

  describe('login', () => {
    it('should create tokens for valid email/password', async () => {
      const loginDto = { email: 'user@example.com', password: 'password123' };
      const user = { id: 'user789', email: 'user@example.com', name: 'User' };

      mockUsersService.validateUser = jest.fn().mockResolvedValue(user);
      mockJwtService.signAsync.mockResolvedValue('mock-token');

      const result = await service.login(loginDto);

      expect(result).toHaveProperty('id', 'user789');
      expect(result).toHaveProperty('accessToken', 'mock-token');
      expect(result).toHaveProperty('refreshToken', 'mock-token');
      expect(mockUsersService.validateUser).toHaveBeenCalledWith(
        'user@example.com',
        'password123',
      );
    });

    it('should throw if invalid credentials', async () => {
      const loginDto = { email: 'wrong@example.com', password: 'wrongpass' };

      mockUsersService.validateUser = jest
        .fn()
        .mockRejectedValue(new Error('Invalid credentials'));

      await expect(service.login(loginDto)).rejects.toThrow(
        'Invalid credentials',
      );
    });
  });

  describe('refreshTokens', () => {
    it('should refresh tokens for valid refresh token', async () => {
      const refreshTokenDto = { refreshToken: 'valid-refresh-token' };
      const payload = { id: 'user123' };
      const user = { id: 'user123' };

      mockJwtService.verify = jest.fn().mockReturnValue(payload);
      mockUsersService.findRefreshToken = jest
        .fn()
        .mockResolvedValue({ isRevoked: false });
      mockUsersService.findById = jest.fn().mockResolvedValue(user);
      mockJwtService.signAsync.mockResolvedValue('mock-token');
      mockUsersService.revokeRefreshToken = jest
        .fn()
        .mockResolvedValue(undefined);
      mockUsersService.revokeAllUserRefreshTokens = jest
        .fn()
        .mockResolvedValue(undefined);
      mockUsersService.createRefreshToken = jest
        .fn()
        .mockResolvedValue(undefined);

      const result = await service.verifyRefreshToken(refreshTokenDto);

      expect(result).toEqual(user);
      expect(mockJwtService.verify).toHaveBeenCalledWith(
        'valid-refresh-token',
        {
          secret: 'test-refresh-secret',
        },
      );
    });

    it('should throw if refresh token is revoked', async () => {
      const refreshTokenDto = { refreshToken: 'revoked-token' };

      mockJwtService.verify = jest.fn().mockReturnValue({ id: 'user123' });
      mockUsersService.findRefreshToken = jest
        .fn()
        .mockResolvedValue({ isRevoked: true });

      await expect(service.verifyRefreshToken(refreshTokenDto)).rejects.toThrow(
        ERROR_MESSAGES.REFRESH_TOKEN_REVOKED.message,
      );
    });

    it('should throw if refresh token is invalid', async () => {
      const refreshTokenDto = { refreshToken: 'invalid-token' };

      mockJwtService.verify = jest.fn().mockImplementation(() => {
        const err: any = new Error('invalid token');
        err.name = 'JsonWebTokenError';
        throw err;
      });

      await expect(service.verifyRefreshToken(refreshTokenDto)).rejects.toThrow(
        ERROR_MESSAGES.INVALID_REFRESH_TOKEN.message,
      );
    });
  });
});
