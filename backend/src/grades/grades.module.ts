import { Module } from '@nestjs/common';
import { SubjectsModule } from '../subjects/subjects.module.js';
import { GradesController } from './grades.controller.js';
import { GradesService } from './grades.service.js';

@Module({
  imports: [SubjectsModule],
  controllers: [GradesController],
  providers: [GradesService],
})
export class GradesModule {}