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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendInterviewInvite = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const errorHandler_1 = require("../middleware/errorHandler");
// For demo purposes, we will use a test account if no real credentials are provided
// In a real app, these would come from env vars
const createTransporter = () => __awaiter(void 0, void 0, void 0, function* () {
    // Check if we have env vars, otherwise use Ethereal
    if (process.env.SMTP_HOST) {
        return nodemailer_1.default.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || '587'),
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });
    }
    try {
        const testAccount = yield nodemailer_1.default.createTestAccount();
        errorHandler_1.logger.info(`Using Ethereal Mail for testing. Preview URL available in logs.`);
        return nodemailer_1.default.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
    }
    catch (err) {
        errorHandler_1.logger.error("Failed to create test email account", err);
        throw err;
    }
});
const sendInterviewInvite = (candidateEmail, candidateName, details) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const transporter = yield createTransporter();
        const date = new Date(details.dateTime).toLocaleString();
        const info = yield transporter.sendMail({
            from: '"AI Interview HR" <hr@ai-interview.com>',
            to: candidateEmail,
            subject: `Interview Invitation: ${details.type} Round`,
            text: `Hello ${candidateName},\n\nYou have been invited to a ${details.type} interview.\n\nDate: ${date}\nDuration: ${details.duration} minutes\n\nJoin Interview: ${details.meetingLink}\n\nBest regards,\nAI Interview Team`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                    <h2 style="color: #4F46E5;">Interview Invitation</h2>
                    <p>Hello <strong>${candidateName}</strong>,</p>
                    <p>We are pleased to invite you to a <strong>${details.type}</strong> interview round.</p>
                    
                    <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <p style="margin: 5px 0;"><strong>📅 Date:</strong> ${date}</p>
                        <p style="margin: 5px 0;"><strong>⏱️ Duration:</strong> ${details.duration} minutes</p>
                    </div>

                    <p>Please join using the link below at the scheduled time:</p>
                    <a href="${details.meetingLink}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
                        Join AI Interview Room
                    </a>

                    <hr style="margin-top: 30px; border: none; border-top: 1px solid #eee;" />
                    <p style="font-size: 12px; color: #666;">If the button doesn't work, copy this link: ${details.meetingLink}</p>
                </div>
            `
        });
        errorHandler_1.logger.info(`Message sent: ${info.messageId}`);
        // Preview only available when using Ethereal account
        if (nodemailer_1.default.getTestMessageUrl(info)) {
            errorHandler_1.logger.info(`Preview URL: ${nodemailer_1.default.getTestMessageUrl(info)}`);
        }
        return info;
    }
    catch (error) {
        errorHandler_1.logger.error("Error sending email", error);
        // Don't crash the request if email fails, but log it
    }
});
exports.sendInterviewInvite = sendInterviewInvite;
