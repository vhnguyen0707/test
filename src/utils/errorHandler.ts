// global error handler
import { Request, Response, NextFunction } from "express";
import { HttpException } from "./httpException";

export function errorHandler(
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction, // Express detects error middleware by its signature otherwise, will not trat as an error handler
): Response {
    if (err instanceof HttpException) {
        return res.status(err.status).json({
            message: err.message
        });
    }

    return res.status(500).json({
        message: "Unknown Error"
    })
}