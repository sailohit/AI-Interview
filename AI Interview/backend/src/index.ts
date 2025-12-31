import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import { initDb } from './db';
import { errorHandler } from './middleware/errorHandler';
import questionRoutes from './routes/questions';
import userRoutes from './routes/users';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

import { globalLimiter } from './middleware/rateLimiter';

app.use(helmet()); // Secure HTTP headers
app.use(cors());
app.use(express.json({ limit: '10kb' })); // Limit body size to 10kb
app.use('/api', globalLimiter); // Apply global rate limiter

// Routes
app.use('/api/questions', questionRoutes);
app.use('/api/users', userRoutes);
import interviewRoutes from './routes/interviews';
app.use('/api/interviews', interviewRoutes);
import candidateRoutes from './routes/candidates';
app.use('/api/candidates', candidateRoutes);
import aiInterviewRoutes from './routes/aiInterview';
app.use('/api/ai-interview', aiInterviewRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// Global Error Handler (must be last)
app.use(errorHandler);

// Initialize DB and Start Server
const startServer = async () => {
    await initDb();
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
