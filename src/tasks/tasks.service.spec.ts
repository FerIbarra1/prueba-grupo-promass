import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { InternalServerErrorException } from '@nestjs/common';

describe('TasksService', () => {
  let service: TasksService;
  let prisma: PrismaService;

  const mockUser = { id: 'user-1' };
  const mockTask = { id: 'task-1', title: 'Test', ownerId: 'user-1', isCompleted: false, createdAt: new Date() };

  const prismaMock = {
    task: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      updateMany: jest.fn(),
      deleteMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should create a task', async () => {
    prisma.task.create = jest.fn().mockResolvedValue(mockTask);

    const result = await service.create(mockUser as any, { title: 'Test' });

    expect(result.title).toBe('Test');
    expect(result.ownerId).toBe('user-1');
  });

  it('should fetch paginated tasks', async () => {
    prisma.$transaction = jest.fn().mockResolvedValue([1, [mockTask]]);

    const result = await service.findAll(mockUser as any, 1, 10);

    expect(result.meta.total).toBe(1);
    expect(result.data[0].id).toBe('task-1');
  });

  it('should remove a task', async () => {
    prisma.task.deleteMany = jest.fn().mockResolvedValue({ count: 1 });

    const result = await service.remove(mockUser as any, 'task-1');

    expect(result).toHaveProperty('message', 'Task deleted successfully');
  });
});
