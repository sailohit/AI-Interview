import { Request, Response, NextFunction } from 'express';
import winston from 'winston';

// Configure Winston Logger
const logger = winston.createLogger({
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        new winston.transports.Console({
            format: winston.format.simple(),
        }),
        // In production, you might write to a file:
        // new winston.transports.File({ filename: 'error.log', level: 'error' }),
    ],
});

import { AppError } from '../utils/AppError';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    logger.error(`${req.method} ${req.originalUrl} - ${err.message}`, {
        stack: err.stack,
        body: req.body,
        query: req.query
    });

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            status: 'error',
            message: err.message,
        });
    }

    // Default to 500 Server Error
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode; // Fallback if status not set
    const message = process.env.NODE_ENV === 'production'
        ? 'Something went wrong. Please try again later.'
        : err.message;

    res.status(statusCode).json({
        status: 'error',
        message: message,
        stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
    });
};

export { logger };
