import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.subject.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { grades: true },
        },
      },
    });
  }

  async findOrCreateByName(rawName: string) {
    const normalized = rawName.trim().replace(/\s+/g, ' ');
    if (!normalized) {
      throw new BadRequestException('Subject name cannot be empty.');
    }

    const existing = await this.prisma.subject.findFirst({
      where: {
        name: {
          equals: normalized,
          mode: 'insensitive',
        },
      },
    });

    if (existing) {
      return existing;
    }

    try {
      return await this.prisma.subject.create({
        data: { name: normalized },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const retry = await this.prisma.subject.findFirst({
          where: { name: { equals: normalized, mode: 'insensitive' } },
        });
        if (retry) return retry;
      }
      throw error;
    }
  }
}