import { BadRequestException, HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './interfaces';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {

  constructor(
    private prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) { }

  async register(registerDto: RegisterDto) {
    try {
      const { name, email, password } = registerDto;
      const emailUser = email.toLowerCase();

      const exists = await this.prisma.user.findUnique({
        where: { email: emailUser },
      });

      if (exists) throw new BadRequestException('The account already exists');

      const hashed = await bcrypt.hash(password, 10);
      const user = await this.prisma.user.create({
        data: { name, email: emailUser, password: hashed, role: 'USER' },
      });

      const { password: _, ...result } = user;

      return {
        user: result,
        token: this.getJwtToken({ id: user.id, role: user.role }),
      };

    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async login(loginDto: LoginDto) {
    try {
      const { email, password } = loginDto;
      const emailUser = email.toLowerCase();

      const user = await this.prisma.user.findUnique({ where: { email: emailUser } });
      if (!user) throw new BadRequestException('Invalid credentials');

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) throw new BadRequestException('Invalid credentials');

      const { password: _, ...result } = user;

      return {
        user: result,
        token: this.getJwtToken({ id: user.id, role: user.role }),
      };

    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  private getJwtToken(payload: JwtPayload) {
    return this.jwtService.sign(payload);
  }

  private handlePrismaError(error: unknown): never {
    if (error instanceof HttpException) {
      throw error;
    }

    if (error && typeof error === 'object' && 'code' in error) {
      const e: any = error;
      switch (e.code) {
        case 'P2002':
          throw new BadRequestException('Unique constraint failed');
        default:
          throw new InternalServerErrorException('Unexpected database error');
      }
    }

    throw new InternalServerErrorException('Unexpected server error');
  }
}
