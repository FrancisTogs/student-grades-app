import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class UpdateGradeDto {
  @ApiPropertyOptional({ example: 95, minimum: 0, maximum: 100, description: 'Updated score (0-100)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Score must be a valid number.' })
  @Min(0, { message: 'Score must be at least 0.' })
  @Max(100, { message: 'Score cannot exceed 100.' })
  score?: number;

  @ApiPropertyOptional({ example: 'Improved after final project', description: 'Updated remarks' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() || null : value))
  @IsOptional()
  @IsString()
  @MaxLength(255)
  remarks?: string | null;
}