import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../db';
import { logger } from '../middleware/errorHandler';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';

export const login = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { username, password } = req.body;
    const [user] = await query(
        'SELECT * FROM users WHERE username = ? OR email = ?',
        [username, username]
    );

    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new AppError('Invalid credentials', 401);
    }

    logger.info(`User logged in: ${user.username}`);
    res.json({ username: user.username, role: user.role, id: user.id });
});

export const getUsers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const users = await query('SELECT id, username, email, role, status, created_at FROM users ORDER BY created_at DESC');
    res.json(users);
});

export const createUser = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { username, email, password, role } = req.body;

    // Manual check removed as express-validator handles it
    // But keeping logical checks if needed

    const id = uuidv4();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    try {
        await query(
            'INSERT INTO users (id, username, email, password, role) VALUES (?, ?, ?, ?, ?)',
            [id, username, email, hashedPassword, role]
        );
    } catch (err: any) {
        if (err.message && err.message.includes('UNIQUE constraint')) {
            throw new AppError('Username or email already exists', 400);
        }
        throw err;
    }

    logger.info(`User created: ${username}`);
    res.status(201).json({ id, username, email, role, status: 'Active' });
});

export const resetPassword = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const { password } = req.body;

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]);
    logger.info(`Password reset for user ${id}`);
    res.json({ message: "Password updated successfully" });
});
