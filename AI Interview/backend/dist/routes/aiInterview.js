"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const aiInterviewController_1 = require("../controllers/aiInterviewController");
const router = express_1.default.Router();
// Setup Multer for Audio Uploads
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path_1.default.join(__dirname, '../../uploads');
        if (!process.env.uploadDir && !require('fs').existsSync(uploadDir)) {
            require('fs').mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${Math.round(Math.random() * 1E9)}.wav`); // Assume wav or webm
    }
});
const upload = (0, multer_1.default)({ storage });
router.post('/process', upload.single('audio'), aiInterviewController_1.processAudio);
router.get('/welcome', aiInterviewController_1.getWelcomeMessage);
exports.default = router;
