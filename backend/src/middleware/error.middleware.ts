import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';

export interface AppError extends Error {
    statusCode?: number;
    isOperational?: boolean;
}

// Express error handler — must have 4 parameters (err, req, res, next)
export const errorMiddleware: ErrorRequestHandler = (
    err: AppError,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const statusCode = err.statusCode ?? 500;
    const message = err.message || 'Internal Server Error';

    // Log error in development
    if (process.env.NODE_ENV !== 'production') {
        console.error(`[Error] ${req.method} ${req.path} — ${statusCode}: ${message}`);
    }

    // Don't send stack traces in production
    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
    });
};

// Helper to create typed errors
export function createError(message: string, statusCode = 500): AppError {
    const err: AppError = new Error(message);
    err.statusCode = statusCode;
    err.isOperational = true;
    return err;
}