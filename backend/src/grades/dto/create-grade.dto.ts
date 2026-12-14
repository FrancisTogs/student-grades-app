import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateGradeDto {
  @ApiProperty({
    example: 'Data Structures & Algorithms',
    description: 'Existing or newly typed subject name',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Subject name is required.' })
  @MaxLength(120)
  subjectName: string;

  @ApiProperty({ example: 92.5, minimum: 0, maximum: 100, description: 'Numeric grade score (0-100)' })
  @Type(() => Number)
  @IsNumber({}, { message: 'Score must be a valid number.' })
  @Min(0, { message: 'Score must be at least 0.' })
  @Max(100, { message: 'Score cannot exceed 100.' })
  score: number;

  @ApiPropertyOptional({ example: 'Excellent midterm performance', description: 'Optional remarks' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
  @IsOptional()
  @IsString()
  @MaxLength(255)
  remarks?: string;
}