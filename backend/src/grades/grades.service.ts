import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { SubjectsService } from '../subjects/subjects.service.js';
import { CreateGradeDto } from './dto/create-grade.dto.js';
import { UpdateGradeDto } from './dto/update-grade.dto.js';

@Injectable()
export class GradesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly subjectsService: SubjectsService,
  ) {}

  async create(studentId: number, dto: CreateGradeDto) {
    const student = await this.prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} was not found.`);
    }

    const subject = await this.subjectsService.findOrCreateByName(dto.subjectName);

    try {
      return await this.prisma.grade.create({
        data: {
          studentId,
          subjectId: subject.id,
          score: dto.score,
          remarks: dto.remarks ?? null,
        },
        include: {
          subject: {
            select: { id: true, name: true },
          },
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException(
          `This student already has a grade recorded for "${subject.name}". Edit the existing grade instead.`,
        );
      }
      throw error;
    }
  }

  async update(studentId: number, gradeId: number, dto: UpdateGradeDto) {
    const existing = await this.prisma.grade.findFirst({
      where: { id: gradeId, studentId },
    });

    if (!existing) {
      throw new NotFoundException(
        `Grade #${gradeId} was not found for student #${studentId}.`,
      );
    }

    return this.prisma.grade.update({
      where: { id: gradeId },
      data: {
        ...(dto.score !== undefined && { score: dto.score }),
        ...(dto.remarks !== undefined && { remarks: dto.remarks }),
      },
      include: {
        subject: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async remove(studentId: number, gradeId: number) {
    const existing = await this.prisma.grade.findFirst({
      where: { id: gradeId, studentId },
    });

    if (!existing) {
      throw new NotFoundException(
        `Grade #${gradeId} was not found for student #${studentId}.`,
      );
    }

    await this.prisma.grade.delete({ where: { id: gradeId } });
    return { message: `Grade #${gradeId} deleted successfully.` };
  }
}