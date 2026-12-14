import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SubjectsService } from './subjects.service.js';

@ApiTags('Subjects')
@Controller('subjects')
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  @Get()
  @ApiOperation({ summary: 'List all subjects entered so far (for autocomplete/selection)' })
  @ApiResponse({ status: 200, description: 'List of subjects returned successfully.' })
  findAll() {
    return this.subjectsService.findAll();
  }
}