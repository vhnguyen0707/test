import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST!,
  user: process.env.DATABASE_USER!,
  password: process.env.DATABASE_PASSWORD!,
  database: process.env.DATABASE_NAME!,
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting seed...',  process.env.DATABASE_USER,  process.env.PASSWORD);

  const teachers = [
    'teacher1@example.com',
    'teacher2@example.com',
    'teacher3@example.com',
  ];
  const students = [
    'studentA@example.com',
    'studentB@example.com',
    'studentC@example.com',
    'studentD@example.com',
  ];

  for (const email of teachers) {
    await prisma.teacher.upsert({
      where: { email },
      create: { email },
      update: {},
    });
  }

  for (const email of students) {
    await prisma.student.upsert({
      where: { email },
      create: { email },
      update: {},
    });
  }

  const teacherMap = await prisma.teacher.findMany({
    where: { email: { in: teachers } },
  });
  const studentMap = await prisma.student.findMany({
    where: { email: { in: students } },
  });

  const t = Object.fromEntries(teacherMap.map((x) => [x.email, x.id]));
  const s = Object.fromEntries(studentMap.map((x) => [x.email, x.id]));

  const registerPairs: Array<[string, string]> = [
    ['teacher1@example.com', 'studentA@example.com'],
    ['teacher1@example.com', 'studentB@example.com'],
    ['teacher2@example.com', 'studentB@example.com'],
    ['teacher2@example.com', 'studentC@example.com'],
    ['teacher3@example.com', 'studentD@example.com'],
  ];

  for (const [teacherEmail, studentEmail] of registerPairs) {
    const teacherId = t[teacherEmail];
    const studentId = s[studentEmail];

    if (!teacherId || !studentId) continue;

    await prisma.registration.upsert({
      where: {
        teacherId_studentId: { teacherId, studentId },
      },
      create: {
        teacherId,
        studentId,
      },
      update: {},
    });
  }

  await prisma.student.upsert({
    where: { email: 'studentD@example.com' },
    create: { email: 'studentD@example.com', suspended: true },
    update: { suspended: true },
  });

  console.log('Seed finished!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
