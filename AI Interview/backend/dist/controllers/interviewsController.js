"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.completeInterview = exports.getInterviews = exports.scheduleInterview = void 0;
const uuid_1 = require("uuid");
const db_1 = require("../db");
const errorHandler_1 = require("../middleware/errorHandler");
const catchAsync_1 = require("../utils/catchAsync");
const AppError_1 = require("../utils/AppError");
const emailService_1 = require("../utils/emailService");
exports.scheduleInterview = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { candidateId, dateTime, duration, type } = req.body;
    // Validate candidate exists
    const [candidate] = yield (0, db_1.query)('SELECT * FROM candidates WHERE id = ?', [candidateId]);
    if (!candidate) {
        throw new AppError_1.AppError('Candidate not found', 404);
    }
    const id = (0, uuid_1.v4)();
    // Generate local meeting link for the AI Interview Room
    const meetingLink = `http://localhost:5173/meeting/${id}`;
    yield (0, db_1.query)(`INSERT INTO interviews (id, candidateId, candidateName, dateTime, duration, type, meetingLink, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Scheduled')`, [id, candidateId, candidate.name, dateTime, duration, type, meetingLink]);
    // Update candidate status
    yield (0, db_1.query)(`UPDATE candidates SET status = 'Interview Scheduled' WHERE id = ?`, [candidateId]);
    // Send Email
    // We do this asynchronously and don't block the response on it, or we could await it to ensure delivery
    // For better UX, usually better to return success and send in background, but for this demo we await 
    // to show any console errors immediately if it fails.
    yield (0, emailService_1.sendInterviewInvite)(candidate.email, candidate.name, {
        dateTime,
        duration,
        type,
        meetingLink
    });
    errorHandler_1.logger.info(`Interview scheduled for ${candidate.name} at ${dateTime}`);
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
}));
exports.getInterviews = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const interviews = yield (0, db_1.query)('SELECT * FROM interviews ORDER BY dateTime ASC');
    res.json(interviews);
}));
exports.completeInterview = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { score, feedback } = req.body;
    yield (0, db_1.query)(`UPDATE interviews SET status = 'Completed', score = ?, feedback = ? WHERE id = ?`, [score, feedback, id]);
    res.json({ message: "Interview completed" });
}));
