import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../db';
import { logger } from '../middleware/errorHandler';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';
import { sendInterviewInvite } from '../utils/emailService';

export const scheduleInterview = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { candidateId, dateTime, duration, type } = req.body;

    // Validate candidate exists
    const [candidate] = await query('SELECT * FROM candidates WHERE id = ?', [candidateId]);
    if (!candidate) {
        throw new AppError('Candidate not found', 404);
    }

    const id = uuidv4();
    // Generate local meeting link for the AI Interview Room
    const meetingLink = `http://localhost:5173/meeting/${id}`;

    await query(
        `INSERT INTO interviews (id, candidateId, candidateName, dateTime, duration, type, meetingLink, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Scheduled')`,
        [id, candidateId, candidate.name, dateTime, duration, type, meetingLink]
    );

    // Update candidate status
    await query(`UPDATE candidates SET status = 'Interview Scheduled' WHERE id = ?`, [candidateId]);

    // Send Email
    // We do this asynchronously and don't block the response on it, or we could await it to ensure delivery
    // For better UX, usually better to return success and send in background, but for this demo we await 
    // to show any console errors immediately if it fails.
    await sendInterviewInvite(candidate.email, candidate.name, {
        dateTime,
        duration,
        type,
        meetingLink
    });

    logger.info(`Interview scheduled for ${candidate.name} at ${dateTime}`);

    res.status(201).json({
        message: "Interview scheduled successfully",
        interview: {
            id,
            candidateId,
            candidateName: candidate.name,
            dateTime,
            duration,
            type,
            meetingLink,
            status: 'Scheduled'
        }
    });
});

export const getInterviews = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const interviews = await query('SELECT * FROM interviews ORDER BY dateTime ASC');
    res.json(interviews);
});

export const completeInterview = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const { score, feedback } = req.body;

    await query(
        `UPDATE interviews SET status = 'Completed', score = ?, feedback = ? WHERE id = ?`,
        [score, feedback, id]
    );

    res.json({ message: "Interview completed" });
});
