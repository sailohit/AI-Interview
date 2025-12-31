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
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const db_1 = require("./db");
const errorHandler_1 = require("./middleware/errorHandler");
const questions_1 = __importDefault(require("./routes/questions"));
const users_1 = __importDefault(require("./routes/users"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const rateLimiter_1 = require("./middleware/rateLimiter");
app.use((0, helmet_1.default)()); // Secure HTTP headers
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '10kb' })); // Limit body size to 10kb
app.use('/api', rateLimiter_1.globalLimiter); // Apply global rate limiter
// Routes
app.use('/api/questions', questions_1.default);
app.use('/api/users', users_1.default);
const interviews_1 = __importDefault(require("./routes/interviews"));
app.use('/api/interviews', interviews_1.default);
const candidates_1 = __importDefault(require("./routes/candidates"));
app.use('/api/candidates', candidates_1.default);
const aiInterview_1 = __importDefault(require("./routes/aiInterview"));
app.use('/api/ai-interview', aiInterview_1.default);
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});
// Global Error Handler (must be last)
app.use(errorHandler_1.errorHandler);
// Initialize DB and Start Server
const startServer = () => __awaiter(void 0, void 0, void 0, function* () {
    yield (0, db_1.initDb)();
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
startServer();
