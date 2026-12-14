import {
  Body,
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateGradeDto } from './dto/create-grade.dto.js';
import { UpdateGradeDto } from './dto/update-grade.dto.js';
import { GradesService } from './grades.service.js';

@ApiTags('Grades')
@Controller('students/:studentId/grades')
export class GradesController {
  constructor(private readonly gradesService: GradesService) {}

  @Post()
  @ApiOperation({
    summary: 'Add a grade for a student (creates subject automatically if it does not exist yet)',
  })
  @ApiParam({ name: 'studentId', type: Number, example: 1 })
  @ApiResponse({ status: 201, description: 'Grade created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid input or score out of range (0-100).' })
  @ApiResponse({ status: 404, description: 'Student not found.' })
  @ApiResponse({ status: 409, description: 'Student already has a grade for this subject.' })
  create(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Body() createGradeDto: CreateGradeDto,
  ) {
    return this.gradesService.create(studentId, createGradeDto);
  }

  @Patch(':gradeId')
  @ApiOperation({ summary: 'Update a student grade score or remarks' })
  @ApiParam({ name: 'studentId', type: Number, example: 1 })
  @ApiParam({ name: 'gradeId', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Grade updated successfully.' })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 404, description: 'Student or grade not found.' })
  update(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Param('gradeId', ParseIntPipe) gradeId: number,
    @Body() updateGradeDto: UpdateGradeDto,
  ) {
    return this.gradesService.update(studentId, gradeId, updateGradeDto);
  }

  @Delete(':gradeId')
  @ApiOperation({ summary: 'Delete a grade entry from a student' })
  @ApiParam({ name: 'studentId', type: Number, example: 1 })
  @ApiParam({ name: 'gradeId', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Grade deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Student or grade not found.' })
  remove(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Param('gradeId', ParseIntPipe) gradeId: number,
  ) {
    return this.gradesService.remove(studentId, gradeId);
  }
}