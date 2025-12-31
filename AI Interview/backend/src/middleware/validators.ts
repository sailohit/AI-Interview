import { body } from 'express-validator';

export const userValidators = {
    login: [
        body('username').trim().notEmpty().withMessage('Username is required'),
        body('password').notEmpty().withMessage('Password is required'),
    ],
    create: [
        body('username').trim().notEmpty().withMessage('Username is required'),
        body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        body('role').isIn(['Admin', 'HR', 'Technical']).withMessage('Invalid role'),
    ],
    resetPassword: [
        body('password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
    ]
};

export const questionValidators = {
    create: [
        body('title').trim().notEmpty().withMessage('Title is required'),
        body('category').trim().notEmpty().withMessage('Category is required'),
        body('difficulty').isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty level'),
    ],
    update: [
        body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
        body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty level'),
    ]
};
