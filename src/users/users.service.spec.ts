import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from 'src/prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: PrismaService;

  const prismaMock = {
    user: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should return paginated users', async () => {
    prisma.$transaction = jest.fn().mockResolvedValue([2, [{ id: '1', name: 'F', email: 'f@test.com', role: 'USER', createdAt: new Date() }]]);

    const result = await service.findAll(1, 10, 'f');

    expect(result.meta.total).toBe(2);
    expect(result.data[0]).toHaveProperty('email', 'f@test.com');
  });

  it('should return all users if no search', async () => {
    prisma.$transaction = jest.fn().mockResolvedValue([1, [{ id: '1', name: 'F', email: 'f@test.com', role: 'USER', createdAt: new Date() }]]);

    const result = await service.findAll();

    expect(result.meta.total).toBe(1);
    expect(result.data.length).toBe(1);
  });
});
