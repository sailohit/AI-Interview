"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = exports.errorHandler = void 0;
const winston_1 = __importDefault(require("winston"));
// Configure Winston Logger
const logger = winston_1.default.createLogger({
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json()),
    transports: [
        new winston_1.default.transports.Console({
            format: winston_1.default.format.simple(),
        }),
        // In production, you might write to a file:
        // new winston.transports.File({ filename: 'error.log', level: 'error' }),
    ],
});
exports.logger = logger;
const AppError_1 = require("../utils/AppError");
const errorHandler = (err, req, res, next) => {
    logger.error(`${req.method} ${req.originalUrl} - ${err.message}`, {
        stack: err.stack,
        body: req.body,
        query: req.query
    });
    if (err instanceof AppError_1.AppError) {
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
exports.errorHandler = errorHandler;
