import { IsOptional, IsString, MaxLength } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTaskDto {
    @ApiProperty({ description: 'Title of the task', maxLength: 255 })
    @IsString()
    @MaxLength(255)
    title: string;

    @ApiPropertyOptional({ description: 'Description of the task', maxLength: 1000 })
    @IsOptional()
    @IsString()
    @MaxLength(1000)
    description?: string;
}