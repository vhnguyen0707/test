import { HttpException } from '../utils/httpException.js';

jest.mock('../prismaClient', () => ({
  prisma: {
    $transaction: jest.fn(),
    teacher: {
      findUnique: jest.fn()
    },
    student: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn()
    },
    registration: {
      createMany: jest.fn(),
      upsert: jest.fn()
    }
  }
}));

import { prisma } from '../prismaClient.js';
import {
  registerStudentsService,
  getCommonStudentsService,
  suspendStudentService,
  retrieveForNotificationsService,
} from './school.service.js';

const mockedPrisma = prisma as jest.Mocked<typeof prisma>;

describe('school.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registerStudentsService', () => {
    it('throws 404 when teacher is not found', async () => {
      mockedPrisma.$transaction.mockImplementation(async (fn) => {
        return fn({
          teacher: { findUnique: jest.fn().mockResolvedValue(null) },
          student: { findMany: jest.fn() },
          registration: { createMany: jest.fn() },
        } as never);
      });

      await expect(registerStudentsService('x@example.com', ['a@example.com'])).rejects.toThrow(HttpException);
      expect(mockedPrisma.$transaction).toHaveBeenCalledTimes(1);
    });

    it('inserts only non-suspended students', async () => {
      mockedPrisma.$transaction.mockImplementation(async (fn) => {
        const tx = {
          teacher: { findUnique: jest.fn().mockResolvedValue({ id: 1, email: 't@example.com' }) },
          student: {
            findMany: jest.fn().mockResolvedValue([
              { id: 10, email: 'a@example.com', suspended: false },
              { id: 11, email: 'b@example.com', suspended: true },
            ]),
          },
          registration: { createMany: jest.fn() },
        } as any;

        await fn(tx);
        expect(tx.registration.createMany).toHaveBeenCalledWith({
          data: [{ teacherId: 1, studentId: 10 }],
          skipDuplicates: true,
        });
      });

      await registerStudentsService('t@example.com', ['a@example.com', 'b@example.com']);
      expect(mockedPrisma.$transaction).toHaveBeenCalledTimes(1);
    });
  });

  describe('getCommonStudentsService', () => {
    it('returns student emails for teachers intersection', async () => {
      mockedPrisma.student.findMany.mockResolvedValueOnce([
        { email: 'a@example.com' },
        { email: 'b@example.com' },
      ] as any);

      const result = await getCommonStudentsService(['t1@example.com', 't2@example.com']);

      expect(result).toEqual(['a@example.com', 'b@example.com']);
      expect(mockedPrisma.student.findMany).toHaveBeenCalledTimes(1);
    });

    it('returns empty for empty input', async () => {
      const result = await getCommonStudentsService([]);
      expect(result).toEqual([]);
      expect(mockedPrisma.student.findMany).not.toHaveBeenCalled();
    });
  });

  describe('suspendStudentService', () => {
    it('throws 404 when student is missing', async () => {
      mockedPrisma.student.findUnique.mockResolvedValue(null as never);
      await expect(suspendStudentService('nobody@example.com')).rejects.toThrow(HttpException);
    });

    it('updates student when found and not suspended', async () => {
      mockedPrisma.student.findUnique.mockResolvedValue({ id: 1, email: 'a@example.com', suspended: false } as any);
      mockedPrisma.student.update.mockResolvedValue({ id: 1, email: 'a@example.com', suspended: true } as any);

      await suspendStudentService('a@example.com');
      expect(mockedPrisma.student.update).toHaveBeenCalledWith({
        where: { email: 'a@example.com' },
        data: { suspended: true },
      });
    });
  });

  describe('retrieveForNotificationsService', () => {
    it('returns teacher-registered + @mentioned non-suspended students unique', async () => {
      mockedPrisma.teacher.findUnique.mockResolvedValue({ id: 1, email: 't@example.com' } as any);

      mockedPrisma.student.findMany
        .mockResolvedValueOnce([{ email: 'mentioned@example.com' }] as any) // mentioned
        .mockResolvedValueOnce([{ email: 'registered1@example.com' }, { email: 'mentioned@example.com' }] as any); // registered

      const result = await retrieveForNotificationsService('t@example.com', 'Hello @mentioned@example.com !');

      expect(new Set(result)).toEqual(new Set(['mentioned@example.com', 'registered1@example.com']));
      expect(mockedPrisma.student.findMany).toHaveBeenCalledTimes(2);
    });

    it('throws 404 if teacher does not exist', async () => {
      mockedPrisma.teacher.findUnique.mockResolvedValue(null as never);
      await expect(retrieveForNotificationsService('unknown@example.com', 'hi')).rejects.toThrow(HttpException);
    });
  });
});