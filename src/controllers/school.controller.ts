import { NextFunction, Request, Response } from "express";
import { registerSchema } from "../validations/register.schema.js";
import { getCommonStudentsSchema } from "../validations/getCommonStudents.schema.js";
import { HttpException } from "../utils/httpException.js";
import { getCommonStudentsService, registerStudentsService, retrieveForNotificationsService, suspendStudentService } from "../services/school.service.js";
import Joi from "joi";
import { suspendSchema } from "../validations/suspend.schema.js";
import { retrieveForNotificationsSchema } from "../validations/retrieveForNotifications.schema.js";

export async function registerStudents(req: Request, res: Response, next: NextFunction) {
    const error = registerSchema.validate(req.body).error as Joi.ValidationError;

    if (error) {
        throw new HttpException(400, error.details[0]?.message || "");
    }

    try {
        const { teacher, students } = req.body
        await registerStudentsService(teacher, students);
        res.sendStatus(204);
    } catch (e) {
        return next(e);
    }
}

export async function getCommonStudents(req: Request, res: Response, next: NextFunction) {
    const { error, value } = getCommonStudentsSchema.validate(req.query);

    if (error) {
        throw new HttpException(400, error.message);
    }

    try {
        const teachers = (value as {teacher: Array<string> }).teacher;
        const students = await getCommonStudentsService(teachers as Array<string>);
        return res.json({students});
    } catch (e) {
        return next(e);
    }
}

export async function suspendStudent(req: Request, res: Response, next: NextFunction) {
    const { error } = suspendSchema.validate(req.body);

    if (error) {
        throw new HttpException(400, error.message);
    }

    try {
        const { student } : { student: string } = req.body;
        await suspendStudentService(student);
        res.sendStatus(204);
    } catch (e) {
        return next(e);
    }
}

export async function retrieveForNotifications(req: Request, res: Response, next: NextFunction) {
    const { error } = retrieveForNotificationsSchema.validate(req.body);

    if (error) {
        throw new HttpException(400, error.message);
    }

    try {
        const { teacher, notification } = req.body;
        const recipients = await retrieveForNotificationsService(teacher, notification);
        res.json({recipients});
    } catch (e) {
        return next(e);
    }
}