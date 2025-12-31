import nodemailer from 'nodemailer';
import { logger } from '../middleware/errorHandler';

// For demo purposes, we will use a test account if no real credentials are provided
// In a real app, these would come from env vars
const createTransporter = async () => {
    // Check if we have env vars, otherwise use Ethereal
    if (process.env.SMTP_HOST) {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || '587'),
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });
    }

    try {
        const testAccount = await nodemailer.createTestAccount();
        logger.info(`Using Ethereal Mail for testing. Preview URL available in logs.`);

        return nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
    } catch (err) {
        logger.error("Failed to create test email account", err);
        throw err;
    }
};

export const sendInterviewInvite = async (
    candidateEmail: string,
    candidateName: string,
    details: {
        dateTime: string;
        type: string;
        duration: number;
        meetingLink: string;
    }
) => {
    try {
        const transporter = await createTransporter();
        const date = new Date(details.dateTime).toLocaleString();

        const info = await transporter.sendMail({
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

        logger.info(`Message sent: ${info.messageId}`);
        // Preview only available when using Ethereal account
        if (nodemailer.getTestMessageUrl(info)) {
            logger.info(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
        }

        return info;
    } catch (error) {
        logger.error("Error sending email", error);
        // Don't crash the request if email fails, but log it
    }
};
