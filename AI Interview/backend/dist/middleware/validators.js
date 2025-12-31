"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.questionValidators = exports.userValidators = void 0;
const express_validator_1 = require("express-validator");
exports.userValidators = {
    login: [
        (0, express_validator_1.body)('username').trim().notEmpty().withMessage('Username is required'),
        (0, express_validator_1.body)('password').notEmpty().withMessage('Password is required'),
    ],
    create: [
        (0, express_validator_1.body)('username').trim().notEmpty().withMessage('Username is required'),
        (0, express_validator_1.body)('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
        (0, express_validator_1.body)('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        (0, express_validator_1.body)('role').isIn(['Admin', 'HR', 'Technical']).withMessage('Invalid role'),
    ],
    resetPassword: [
        (0, express_validator_1.body)('password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
    ]
};
exports.questionValidators = {
    create: [
        (0, express_validator_1.body)('title').trim().notEmpty().withMessage('Title is required'),
        (0, express_validator_1.body)('category').trim().notEmpty().withMessage('Category is required'),
        (0, express_validator_1.body)('difficulty').isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty level'),
    ],
    update: [
        (0, express_validator_1.body)('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
        (0, express_validator_1.body)('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty level'),
    ]
};
