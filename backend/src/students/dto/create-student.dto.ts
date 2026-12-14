import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateStudentDto {
  @ApiProperty({ example: '2026-00101', description: 'Unique student ID number' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Student number is required.' })
  @MaxLength(50)
  studentNumber: string;

  @ApiProperty({ example: 'Juan', description: 'Student first name' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'First name is required.' })
  @MaxLength(100)
  firstName: string;

  @ApiProperty({ example: 'Dela Cruz', description: 'Student last name' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Last name is required.' })
  @MaxLength(100)
  lastName: string;

  @ApiProperty({ example: 'juan.delacruz@example.com', description: 'Unique student email address' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Please provide a valid email address.' })
  @IsNotEmpty({ message: 'Email is required.' })
  @MaxLength(150)
  email: string;

  @ApiPropertyOptional({ example: 'BS Computer Science', description: 'Degree program or course' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
  @IsOptional()
  @IsString()
  @MaxLength(150)
  course?: string;
}