import express from 'express';
import multer from 'multer';
import path from 'path';
import { processAudio, getWelcomeMessage } from '../controllers/aiInterviewController';

const router = express.Router();

// Setup Multer for Audio Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../../uploads');
        if (!process.env.uploadDir && !require('fs').existsSync(uploadDir)) {
            require('fs').mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${Math.round(Math.random() * 1E9)}.wav`); // Assume wav or webm
    }
});

const upload = multer({ storage });

router.post('/process', upload.single('audio'), processAudio);
router.get('/welcome', getWelcomeMessage);

export default router;
