import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const subjectNames = [
    'Data Structures & Algorithms',
    'Database Management Systems',
    'Web Application Development',
    'Operating Systems',
    'Software Engineering',
  ];

  const subjects: Record<string, { id: number; name: string }> = {};
  for (const name of subjectNames) {
    const subject = await prisma.subject.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    subjects[name] = subject;
  }

  const student1 = await prisma.student.upsert({
    where: { studentNumber: '2026-00101' },
    update: {},
    create: {
      studentNumber: '2026-00101',
      firstName: 'Andrea',
      lastName: 'Reyes',
      email: 'andrea.reyes@example.com',
      course: 'BS Computer Science',
    },
  });

  const student2 = await prisma.student.upsert({
    where: { studentNumber: '2026-00102' },
    update: {},
    create: {
      studentNumber: '2026-00102',
      firstName: 'Marco',
      lastName: 'Santos',
      email: 'marco.santos@example.com',
      course: 'BS Information Technology',
    },
  });

  const student3 = await prisma.student.upsert({
    where: { studentNumber: '2026-00103' },
    update: {},
    create: {
      studentNumber: '2026-00103',
      firstName: 'Clarissa',
      lastName: 'Lim',
      email: 'clarissa.lim@example.com',
      course: 'BS Data Science',
    },
  });

  const student4 = await prisma.student.upsert({
    where: { studentNumber: '2026-00104' },
    update: {},
    create: {
      studentNumber: '2026-00104',
      firstName: 'Rafael',
      lastName: 'Mendoza',
      email: 'rafael.mendoza@example.com',
      course: 'BS Computer Engineering',
    },
  });

  const sampleGrades = [
    {
      studentId: student1.id,
      subjectId: subjects['Data Structures & Algorithms'].id,
      score: 94.5,
      remarks: 'Top exam score',
    },
    {
      studentId: student1.id,
      subjectId: subjects['Database Management Systems'].id,
      score: 91.0,
      remarks: 'Strong schema design',
    },
    {
      studentId: student1.id,
      subjectId: subjects['Web Application Development'].id,
      score: 96.0,
      remarks: 'Complete full-stack project',
    },
    {
      studentId: student2.id,
      subjectId: subjects['Database Management Systems'].id,
      score: 86.5,
      remarks: 'Good SQL query optimization',
    },
    {
      studentId: student2.id,
      subjectId: subjects['Web Application Development'].id,
      score: 89.0,
      remarks: null,
    },
    {
      studentId: student3.id,
      subjectId: subjects['Data Structures & Algorithms'].id,
      score: 92.0,
      remarks: null,
    },
    {
      studentId: student3.id,
      subjectId: subjects['Operating Systems'].id,
      score: 88.5,
      remarks: 'Solid concurrency lab',
    },
    {
      studentId: student3.id,
      subjectId: subjects['Software Engineering'].id,
      score: 95.0,
      remarks: 'Clean architecture & documentation',
    },
  ];

  for (const grade of sampleGrades) {
    await prisma.grade.upsert({
      where: {
        studentId_subjectId: {
          studentId: grade.studentId,
          subjectId: grade.subjectId,
        },
      },
      update: {
        score: grade.score,
        remarks: grade.remarks,
      },
      create: grade,
    });
  }

  console.log(
    `Seeded ${[student1, student2, student3, student4].length} students, ${subjectNames.length} subjects, and ${sampleGrades.length} grades.`,
  );
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });