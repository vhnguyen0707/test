import { NextFunction, Request, Response } from "express";
import { registerSchema } from "../validations/register.schema";
import { getCommonStudentsSchema } from "../validations/getCommonStudents.schema";
import { HttpException } from "../utils/httpException";
import { registerStudentsService } from "../services/register.service";
import Joi from "joi";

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
    const { error } = getCommonStudentsSchema.validate(req.body);

    if (error) {
        throw new HttpException(400, error.message);
    }

    try {
        const teachers = req.query.teacher as string | Array<string>;
    } catch (e) {}
}

export async function suspendStudent(req: Request, res: Response, next: NextFunction) {
    const { error } = registerSchema.validate(req.body);

    if (error) {
        throw new HttpException(400, error.message);
    }
}

export async function retrieveNotificationStudentsList(req: Request, res: Response, next: NextFunction) {
    const { error } = registerSchema.validate(req.body);

    if (error) {
        throw new HttpException(400, error.message);
    }
}