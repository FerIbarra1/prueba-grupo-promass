import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { BadRequestException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaService;
  let jwtService: JwtService;

  const mockUser = {
    id: '1',
    name: 'Fernando',
    email: 'fernando@example.com',
    password: 'hashedpassword',
    role: 'USER',
  };

  const prismaMock = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  const jwtMock = {
    sign: jest.fn().mockReturnValue('mock-token'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: JwtService, useValue: jwtMock },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should register a new user', async () => {
    prisma.user.findUnique = jest.fn().mockResolvedValue(null);
    prisma.user.create = jest.fn().mockResolvedValue(mockUser);
    jest.spyOn(bcrypt, 'hash').mockImplementation(() => Promise.resolve('hashedpassword'));

    const result = await service.register({
      name: 'Fernando',
      email: 'fernando@example.com',
      password: 'password123',
    });

    expect(result).toHaveProperty('token', 'mock-token');
    expect(result.user.email).toBe('fernando@example.com');
  });

  it('should throw if email already exists', async () => {
    prisma.user.findUnique = jest.fn().mockResolvedValue(mockUser);

    await expect(
      service.register({ name: 'F', email: 'fernando@example.com', password: '123456' })
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should login a user', async () => {
    prisma.user.findUnique = jest.fn().mockResolvedValue(mockUser);
    jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(true));

    const result = await service.login({ email: 'fernando@example.com', password: '123456' });

    expect(result).toHaveProperty('token', 'mock-token');
    expect(result.user.id).toBe(mockUser.id);
  });

  it('should throw invalid credentials if user not found', async () => {
    prisma.user.findUnique = jest.fn().mockResolvedValue(null);

    await expect(
      service.login({ email: 'noone@example.com', password: '123456' })
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
