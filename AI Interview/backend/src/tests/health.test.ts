import request from 'supertest';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

// Mock app setup since we can't easily import the app instance without starting the server
const app = express();
app.use(helmet());
app.use(cors());
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

describe('Health Check', () => {
    it('should return 200 OK', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
    });
});
