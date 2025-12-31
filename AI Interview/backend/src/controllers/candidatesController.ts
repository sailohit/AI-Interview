import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../db';
import { catchAsync } from '../utils/catchAsync';

export const getCandidates = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const candidates = await query('SELECT * FROM candidates ORDER BY created_at DESC');
    res.json(candidates);
});

export const addCandidate = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, phone, technology, experience } = req.body;
    const id = uuidv4();

    await query(
        `INSERT INTO candidates (id, name, email, phone, technology, experience, status) 
         VALUES (?, ?, ?, ?, ?, ?, 'Registered')`,
        [id, name, email, phone, technology, experience]
    );

    res.status(201).json({ id, name, email, phone, technology, experience, status: 'Registered' });
});
