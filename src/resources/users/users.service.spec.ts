import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { User, UserRefreshToken } from '@core/entities';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import { ERROR_MESSAGES } from '@core/messages';

describe('UsersService', () => {
  let service: UsersService;
  let userRepository: Repository<User>;
  let refreshTokenRepository: Repository<UserRefreshToken>;

  const mockUserRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
  };

  const mockRefreshTokenRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(UserRefreshToken),
          useValue: mockRefreshTokenRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    refreshTokenRepository = module.get<Repository<UserRefreshToken>>(
      getRepositoryToken(UserRefreshToken),
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByEmail', () => {
    it('should return user when found', async () => {
      const user = { id: '1', email: 'test@example.com', name: 'Test User' };
      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await service.findByEmail('test@example.com');

      expect(result).toEqual(user);
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('should return null when user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      const result = await service.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });
  });

  describe('findByGoogleId', () => {
    it('should return user when found', async () => {
      const user = {
        id: '1',
        googleId: 'google123',
        email: 'test@example.com',
      };
      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await service.findByGoogleId('google123');

      expect(result).toEqual(user);
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { googleId: 'google123' },
      });
    });
  });

  describe('findByFacebookId', () => {
    it('should return user when found', async () => {
      const user = { id: '1', facebookId: 'fb123', email: 'test@example.com' };
      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await service.findByFacebookId('fb123');

      expect(result).toEqual(user);
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { facebookId: 'fb123' },
      });
    });
  });

  describe('create', () => {
    it('should create user with hashed password', async () => {
      const registerDto = {
        email: 'new@example.com',
        password: 'password123',
        name: 'New User',
      };

      const hashedPassword = 'hashed-password';
      const createdUser = { ...registerDto, password: hashedPassword };
      const savedUser = { id: '1', ...createdUser };

      jest.spyOn(bcrypt, 'hash').mockResolvedValue(hashedPassword as never);
      mockUserRepository.create.mockReturnValue(createdUser);
      mockUserRepository.save.mockResolvedValue(savedUser);

      const result = await service.create(registerDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(mockUserRepository.create).toHaveBeenCalledWith({
        ...registerDto,
        password: hashedPassword,
      });
      expect(mockUserRepository.save).toHaveBeenCalledWith(createdUser);
      expect(result).toEqual(savedUser);
    });
  });

  describe('createFromGoogle', () => {
    it('should create user from Google data', async () => {
      const googleData = {
        email: 'google@example.com',
        name: 'Google User',
        profilePictureUrl: 'https://example.com/photo.jpg',
        googleId: 'google123',
      };

      const createdUser = { ...googleData, password: null };
      const savedUser = { id: '1', ...createdUser };

      mockUserRepository.create.mockReturnValue(createdUser);
      mockUserRepository.save.mockResolvedValue(savedUser);

      const result = await service.createFromGoogle(googleData);

      expect(mockUserRepository.create).toHaveBeenCalledWith({
        ...googleData,
        password: null,
      });
      expect(result).toEqual(savedUser);
    });
  });

  describe('createFromFacebook', () => {
    it('should create user from Facebook data', async () => {
      const facebookData = {
        email: 'facebook@example.com',
        name: 'Facebook User',
        profilePictureUrl: 'https://example.com/fbphoto.jpg',
        facebookId: 'fb123',
      };

      const createdUser = { ...facebookData, password: null };
      const savedUser = { id: '1', ...createdUser };

      mockUserRepository.create.mockReturnValue(createdUser);
      mockUserRepository.save.mockResolvedValue(savedUser);

      const result = await service.createFromFacebook(facebookData);

      expect(mockUserRepository.create).toHaveBeenCalledWith({
        ...facebookData,
        password: null,
      });
      expect(result).toEqual(savedUser);
    });
  });

  describe('validateUser', () => {
    it('should return user for valid credentials', async () => {
      const user = {
        id: '1',
        email: 'test@example.com',
        password: 'hashed-password',
      };

      mockUserRepository.findOne.mockResolvedValue(user);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const result = await service.validateUser(
        'test@example.com',
        'password123',
      );

      expect(result).toEqual(user);
      expect(bcrypt.compare).toHaveBeenCalledWith(
        'password123',
        'hashed-password',
      );
    });

    it('should throw UnauthorizedException for invalid email', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.validateUser('nonexistent@example.com', 'password123'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      const user = {
        id: '1',
        email: 'test@example.com',
        password: 'hashed-password',
      };

      mockUserRepository.findOne.mockResolvedValue(user);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      await expect(
        service.validateUser('test@example.com', 'wrongpassword'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refresh tokens', () => {
    it('should create refresh token', async () => {
      const tokenEntity = {
        id: '1',
        refreshToken: 'rt123',
        user: { id: 'u1' },
      };
      mockRefreshTokenRepository.create.mockReturnValue(tokenEntity);
      mockRefreshTokenRepository.save.mockResolvedValue(tokenEntity);

      const result = await service.createRefreshToken('u1', 'rt123');

      expect(mockRefreshTokenRepository.create).toHaveBeenCalledWith({
        refreshToken: 'rt123',
        user: { id: 'u1' },
      });
      expect(result).toEqual(tokenEntity);
    });

    it('should find refresh token if not revoked', async () => {
      const tokenEntity = {
        refreshToken: 'rt123',
        isRevoked: false,
        user: { id: 'u1' },
      };
      mockRefreshTokenRepository.findOne.mockResolvedValue(tokenEntity);

      const result = await service.findRefreshToken('rt123');

      expect(result).toEqual(tokenEntity);
      expect(mockRefreshTokenRepository.findOne).toHaveBeenCalledWith({
        where: { refreshToken: 'rt123', isRevoked: false },
        relations: ['user'],
      });
    });

    it('should revoke one refresh token', async () => {
      await service.revokeRefreshToken('rt123');
      expect(mockRefreshTokenRepository.update).toHaveBeenCalledWith(
        { refreshToken: 'rt123' },
        { isRevoked: true },
      );
    });

    it('should revoke all refresh tokens for user', async () => {
      await service.revokeAllUserRefreshTokens('u1');
      expect(mockRefreshTokenRepository.update).toHaveBeenCalledWith(
        { user: { id: 'u1' } },
        { isRevoked: true },
      );
    });
  });

  describe('profile', () => {
    it('should return user profile', async () => {
      const user = { id: '1', email: 'test@example.com' };
      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await service.getProfile('1');

      expect(result).toEqual(user);
    });

    it('should throw BadRequestException when user not found on getProfile', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.getProfile('1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should update user profile', async () => {
      const user = { id: '1', email: 'test@example.com' };
      mockUserRepository.findOne.mockResolvedValue(user);

      mockUserRepository.update.mockResolvedValue({ affected: 1 } as any);
      mockUserRepository.findOne.mockResolvedValue({
        ...user,
        name: 'Updated',
      });

      const result = await service.updateProfile('1', { name: 'Updated' });

      expect(mockUserRepository.update).toHaveBeenCalledWith('1', {
        name: 'Updated',
      });
      expect(result.name).toBe('Updated');
    });

    it('should throw BadRequestException when user not found on updateProfile', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateProfile('1', { name: 'Updated' }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
