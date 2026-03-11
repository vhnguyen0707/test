import { HttpException } from '../utils/httpException.js';

jest.mock('../services/school.service', () => ({
  registerStudentsService: jest.fn(),
  getCommonStudentsService: jest.fn(),
  suspendStudentService: jest.fn(),
  retrieveForNotificationsService: jest.fn(),
}));

jest.mock('../validations/register.schema', () => ({
  registerSchema: { validate: jest.fn() },
}));

jest.mock('../validations/getCommonStudents.schema', () => ({
  getCommonStudentsSchema: { validate: jest.fn() },
}));

jest.mock('../validations/suspend.schema', () => ({
  suspendSchema: { validate: jest.fn() },
}));

jest.mock('../validations/retrieveForNotifications.schema', () => ({
  retrieveForNotificationsSchema: { validate: jest.fn() },
}));

import {
  registerStudents,
  getCommonStudents,
  suspendStudent,
  retrieveForNotifications,
} from './school.controller.js';

import {
  registerStudentsService,
  getCommonStudentsService,
  suspendStudentService,
  retrieveForNotificationsService,
} from '../services/school.service.js';

import {
  registerSchema,
} from '../validations/register.schema.js';
import { getCommonStudentsSchema } from '../validations/getCommonStudents.schema.js';
import { suspendSchema } from '../validations/suspend.schema.js';
import { retrieveForNotificationsSchema } from '../validations/retrieveForNotifications.schema.js';

const mockedRegisterStudentsService = registerStudentsService as jest.Mock;
const mockedGetCommonStudentsService = getCommonStudentsService as jest.Mock;
const mockedSuspendStudentService = suspendStudentService as jest.Mock;
const mockedRetrieveForNotificationsService = retrieveForNotificationsService as jest.Mock;

const mockedRegisterSchema = registerSchema as any;
const mockedGetCommonStudentsSchema = getCommonStudentsSchema as any;
const mockedSuspendSchema = suspendSchema as any;
const mockedRetrieveForNotificationsSchema = retrieveForNotificationsSchema as any;

describe('school.controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registerStudents', () => {
    it('returns 204 on success', async () => {
      mockedRegisterSchema.validate.mockReturnValue({ error: null });
      mockedRegisterStudentsService.mockResolvedValue(undefined);

      const req: any = { body: { teacher: 't@example.com', students: ['s1@example.com'] } };
      const res: any = { sendStatus: jest.fn() };
      const next = jest.fn();

      await registerStudents(req, res, next);

      expect(mockedRegisterStudentsService).toHaveBeenCalledWith('t@example.com', ['s1@example.com']);
      expect(res.sendStatus).toHaveBeenCalledWith(204);
    });

    it('throws HttpException when validation fails', async () => {
      mockedRegisterSchema.validate.mockReturnValue({ error: { details: [{ message: 'bad' }] } });

      const req: any = { body: {} };
      const res: any = { sendStatus: jest.fn() };
      const next = jest.fn();

      await expect(registerStudents(req, res, next)).rejects.toThrow(HttpException);
      expect(mockedRegisterStudentsService).not.toHaveBeenCalled();
    });

    it('passes service error to next', async () => {
      mockedRegisterSchema.validate.mockReturnValue({ error: null });
      mockedRegisterStudentsService.mockRejectedValue(new Error('boom'));

      const req: any = { body: { teacher: 't@example.com', students: ['s1@example.com'] } };
      const res: any = { sendStatus: jest.fn() };
      const next = jest.fn();

      await registerStudents(req, res, next);

      expect(next).toHaveBeenCalledWith(new Error('boom'));
    });
  });

  describe('getCommonStudents', () => {
    it('returns student list', async () => {
      mockedGetCommonStudentsSchema.validate.mockReturnValue({ error: null, value: { teacher: ['t@example.com'] } });
      mockedGetCommonStudentsService.mockResolvedValue(['student1@example.com']);

      const req: any = { query: { teacher: ['t@example.com'] } };
      const res: any = { json: jest.fn() };
      const next = jest.fn();

      await getCommonStudents(req, res, next);

      expect(mockedGetCommonStudentsService).toHaveBeenCalledWith(['t@example.com']);
      expect(res.json).toHaveBeenCalledWith({ students: ['student1@example.com'] });
    });

    it('throws HttpException when validation fails', async () => {
      mockedGetCommonStudentsSchema.validate.mockReturnValue({ error: { message: 'bad input' } });

      await expect(getCommonStudents({ query: {} } as any, { json: jest.fn() } as any, jest.fn())).rejects.toThrow(HttpException);
    });
  });

  describe('suspendStudent', () => {
    it('returns 204 on success', async () => {
      mockedSuspendSchema.validate.mockReturnValue({ error: null });
      mockedSuspendStudentService.mockResolvedValue(undefined);

      const req: any = { body: { student: 's@example.com' } };
      const res: any = { sendStatus: jest.fn() };
      const next = jest.fn();

      await suspendStudent(req, res, next);

      expect(mockedSuspendStudentService).toHaveBeenCalledWith('s@example.com');
      expect(res.sendStatus).toHaveBeenCalledWith(204);
    });

    it('throws HttpException when validation fails', async () => {
      mockedSuspendSchema.validate.mockReturnValue({ error: { message: 'bad' } });
      await expect(suspendStudent({ body: {} } as any, { sendStatus: jest.fn() } as any, jest.fn())).rejects.toThrow(HttpException);
    });
  });

  describe('retrieveForNotifications', () => {
    it('returns recipients list', async () => {
      mockedRetrieveForNotificationsSchema.validate.mockReturnValue({ error: null });
      mockedRetrieveForNotificationsService.mockResolvedValue(['a@example.com', 'b@example.com']);

      const req: any = { body: { teacher: 't@example.com', notification: 'hello' } };
      const res: any = { json: jest.fn() };
      const next = jest.fn();

      await retrieveForNotifications(req, res, next);

      expect(mockedRetrieveForNotificationsService).toHaveBeenCalledWith('t@example.com', 'hello');
      expect(res.json).toHaveBeenCalledWith({ recipients: ['a@example.com', 'b@example.com'] });
    });

    it('throws HttpException when validation fails', async () => {
      mockedRetrieveForNotificationsSchema.validate.mockReturnValue({ error: { message: 'bad' } });
      await expect(retrieveForNotifications({ body: {} } as any, { json: jest.fn() } as any, jest.fn())).rejects.toThrow(HttpException);
    });
  });
});