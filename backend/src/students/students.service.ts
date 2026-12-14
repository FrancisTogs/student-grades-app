import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  private calculateAverage(scores: number[]): number | null {
    if (scores.length === 0) return null;
    const sum = scores.reduce((acc, val) => acc + val, 0);
    return Number((sum / scores.length).toFixed(2));
  }

  private handleUniqueConstraint(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const target = (error.meta?.target as string[]) ?? [];
      if (target.includes('student_number')) {
        throw new ConflictException('A student with this student number already exists.');
      }
      if (target.includes('email')) {
        throw new ConflictException('A student with this email already exists.');
      }
      throw new ConflictException('Student record conflicts with an existing entry.');
    }
    throw error;
  }

  async findAll() {
    const students = await this.prisma.student.findMany({
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
      include: { grades: { select: { score: true } } },
    });

    return students.map(({ grades, ...student }) => ({
      ...student,
      gradeCount: grades.length,
      averageScore: this.calculateAverage(grades.map((g) => g.score)),
    }));
  }

  async findOne(id: number) {
    const student = await this.prisma.student.findUnique({
      where: { id },
      include: {
        grades: {
          include: { subject: { select: { id: true, name: true } } },
          orderBy: { subject: { name: 'asc' } },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${id} was not found.`);
    }

    return {
      ...student,
      gradeCount: student.grades.length,
      averageScore: this.calculateAverage(student.grades.map((g) => g.score)),
    };
  }

  async create(dto: CreateStudentDto) {
    try {
      return await this.prisma.student.create({
        data: {
          studentNumber: dto.studentNumber,
          firstName: dto.firstName,
          lastName: dto.lastName,
          email: dto.email,
          course: dto.course ?? null,
        },
      });
    } catch (error) {
      this.handleUniqueConstraint(error);
    }
  }

  async update(id: number, dto: UpdateStudentDto) {
    await this.findOne(id);
    try {
      return await this.prisma.student.update({
        where: { id },
        data: {
          ...(dto.studentNumber !== undefined && { studentNumber: dto.studentNumber }),
          ...(dto.firstName !== undefined && { firstName: dto.firstName }),
          ...(dto.lastName !== undefined && { lastName: dto.lastName }),
          ...(dto.email !== undefined && { email: dto.email }),
          ...(dto.course !== undefined && { course: dto.course ?? null }),
        },
      });
    } catch (error) {
      this.handleUniqueConstraint(error);
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.student.delete({ where: { id } });
    return { message: `Student #${id} and associated grades were deleted.` };
  }
}