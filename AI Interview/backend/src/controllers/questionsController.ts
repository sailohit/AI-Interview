import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../db';
import { logger } from '../middleware/errorHandler';
import { catchAsync } from '../utils/catchAsync';

export const getQuestions = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { technology, complexity } = req.query;
    let sql = 'SELECT * FROM questions WHERE 1=1'; // Basic query builder pattern
    const params: any[] = [];

    if (technology) {
        sql += ' AND technology = ?';
        params.push(technology);
    }
    if (complexity) {
        sql += ' AND complexity = ?';
        params.push(complexity);
    }

    sql += ' ORDER BY created_at DESC';

    const questions = await query(sql, params);

    // SQLite stores JSON as string, parse it back
    const parsedQuestions = questions.map((q: any) => ({
        ...q,
        options: q.options ? JSON.parse(q.options) : []
    }));

    res.json(parsedQuestions);
});

export const createQuestion = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { text, type, options, correct_answer, technology, category, complexity } = req.body;

    // Validation is now handled by middleware

    const id = uuidv4();
    const optionsString = options ? JSON.stringify(options) : null;

    await query(
        `INSERT INTO questions (id, text, type, options, correct_answer, technology, category, complexity) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, text, type, optionsString, correct_answer, technology, category, complexity]
    );

    logger.info(`Question created: ${id}`);
    res.status(201).json({ id, ...req.body });
});

export const updateQuestion = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const { text, type, options, correct_answer, technology, category, complexity } = req.body;

    const optionsString = options ? JSON.stringify(options) : null;

    await query(
        `UPDATE questions 
            SET text = ?, type = ?, options = ?, correct_answer = ?, technology = ?, category = ?, complexity = ?, version = version + 1 
            WHERE id = ?`,
        [text, type, optionsString, correct_answer, technology, category, complexity, id]
    );

    logger.info(`Question updated: ${id}`);
    res.json({ message: "Question updated successfully" });
});

export const deleteQuestion = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    await query('DELETE FROM questions WHERE id = ?', [id]);
    logger.info(`Question deleted: ${id}`);
    res.json({ message: "Question deleted successfully" });
});
