// global error handler
import { Request, Response, NextFunction } from "express";
import { HttpException } from "../utils/httpException.js";

export function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
): Response {
    if (err instanceof HttpException) {
        return res.status(err.status).json({
            message: (err as Error)?.message ?? "Unknown Error"
        });
    }

    return res.status(500).json({
        message: "Unknown Error"
    })
}