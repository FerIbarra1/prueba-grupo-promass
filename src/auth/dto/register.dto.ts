import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
    @ApiProperty({ description: 'Full name of the user', example: 'Fernando Ibarra' })
    @IsString()
    name: string;

    @ApiProperty({ description: 'Email address of the user', example: 'fernando@example.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ description: 'Password with minimum 6 characters', example: 'password123' })
    @IsString()
    @MinLength(6)
    password: string;
}