import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async findAll(page = 1, limit = 10, search?: string) {
        const take = limit;
        const skip = (page - 1) * take;

        try {
            const where: Prisma.UserWhereInput = search
                ? {
                    OR: [
                        { email: { contains: search, mode: 'insensitive' as Prisma.QueryMode } },
                        { name: { contains: search, mode: 'insensitive' as Prisma.QueryMode } },
                    ],
                }
                : {};

            const [total, items] = await this.prisma.$transaction([
                this.prisma.user.count({ where }),
                this.prisma.user.findMany({
                    where,
                    skip,
                    take,
                    orderBy: { createdAt: 'asc' },
                    select: { id: true, name: true, email: true, role: true, createdAt: true },
                }),
            ]);

            const totalPages = Math.ceil(total / take);
            return {
                data: items,
                meta: { total, page, limit: take, totalPages },
            };
        } catch (error) {
            console.error('Error paginating users:', error);
            throw new InternalServerErrorException('Failed to retrieve users');
        }
    }
}