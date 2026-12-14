import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { GradesModule } from './grades/grades.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { StudentsModule } from './students/students.module.js';
import { SubjectsModule } from './subjects/subjects.module.js';

@Module({
  imports: [PrismaModule, StudentsModule, SubjectsModule, GradesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}