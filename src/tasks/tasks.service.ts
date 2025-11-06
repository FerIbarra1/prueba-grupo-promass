import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma, User } from 'generated/prisma/client';
import { CreateTaskDto, UpdateTaskDto } from './dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) { }

  async create(user: User, createTaskDto: CreateTaskDto) {
    try {
      return await this.prisma.task.create({
        data: {
          ...createTaskDto,
          ownerId: user.id,
        },
      });
    } catch (error) {
      console.error('Error creating task:', error);
      throw new InternalServerErrorException('Failed to create task');
    }
  }

  async findAll(
    user: User,
    page = 1,
    limit = 10,
    title?: string,
    isCompleted?: boolean,
  ) {
    const take = limit;
    const skip = (page - 1) * take;

    try {
      const where: Prisma.TaskWhereInput = {
        ownerId: user.id,
        AND: [
          title
            ? { title: { contains: title, mode: 'insensitive' as Prisma.QueryMode } }
            : {},
          isCompleted !== undefined ? { isCompleted } : {},
        ],
      };

      const [total, tasks] = await this.prisma.$transaction([
        this.prisma.task.count({ where }),
        this.prisma.task.findMany({
          where,
          skip,
          take,
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      const totalPages = Math.ceil(total / take);

      return {
        data: tasks,
        meta: { total, page, limit: take, totalPages },
      };
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw new InternalServerErrorException('Failed to retrieve tasks');
    }
  }

  async findOne(user: User, id: string) {
    try {
      const task = await this.prisma.task.findFirst({
        where: { id, ownerId: user.id },
      });
      return task;
    } catch (error) {
      console.error('Error fetching task:', error);
      throw new InternalServerErrorException('Failed to retrieve task');
    }
  }

  async update(user: User, id: string, updateTaskDto: UpdateTaskDto) {
    try {

      const task = await this.prisma.task.findUnique({
        where: { id, ownerId: user.id },
      });

      if (!task) {
        throw new InternalServerErrorException('Task not found');
      }

      await this.prisma.task.updateMany({
        where: { id, ownerId: user.id },
        data: updateTaskDto,
      });

      return this.prisma.task.findUnique({
        where: { id, ownerId: user.id },
      });
    } catch (error) {
      console.error('Error updating task:', error);
      throw new InternalServerErrorException('Failed to update task');
    }
  }

  async remove(user: User, id: string) {
    try {
      await this.prisma.task.deleteMany({
        where: { id, ownerId: user.id },
      });

      return { message: 'Task deleted successfully' };
    } catch (error) {
      console.error('Error deleting task:', error);
      throw new InternalServerErrorException('Failed to delete task');
    }
  }
}
