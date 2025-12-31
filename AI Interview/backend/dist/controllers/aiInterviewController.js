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
exports.getWelcomeMessage = exports.processAudio = void 0;
const child_process_1 = require("child_process");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const catchAsync_1 = require("../utils/catchAsync");
const AppError_1 = require("../utils/AppError");
// Manage Python Process
// For simplicity in this demo, we might spawn a new process per request or keep one alive.
// Keeping one alive is better for Whisper model loading time (2-5s).
// But for robustness in dev, let's try spawning or see if we can maintain a singleton.
let pythonProcess = null;
const startPythonProcess = () => {
    if (pythonProcess)
        return pythonProcess;
    const scriptPath = path_1.default.join(__dirname, '../../python/ai_engine.py');
    // Using 'py' or 'python' depending on system. We know 'py' works for this user.
    pythonProcess = (0, child_process_1.spawn)('py', [scriptPath]);
    pythonProcess.stdout.on('data', (data) => {
        // console.log(`Python Stdout: ${data}`);
    });
    pythonProcess.stderr.on('data', (data) => {
        console.error(`Python Stderr: ${data}`);
    });
    pythonProcess.on('close', (code) => {
        console.log(`Python process exited with code ${code}`);
        pythonProcess = null;
    });
    return pythonProcess;
};
// Start it immediately
startPythonProcess();
const sendToPython = (data) => {
    return new Promise((resolve, reject) => {
        const process = startPythonProcess();
        // We need a way to correlate request/response if strictly stream based.
        // For simple strict request-response without ID, we can attach a one-time listener.
        // BUT stdio is a stream.
        // A safer way for this quick implementation:
        // Spawn a NEW process for every "Transcribe" request (slow, but safe from mixups).
        // OR rely on the fact that we are single threaded in Node event loop for this demo? 
        // No, multiple requests will mix up stdout.
        // Better Approach for Demo: Spawn new process for heavy tasks if persistence is too complex to manage concurrency.
        // Whisper load time is the issue. 
        // Let's TRY persistent process with a queue or simple "one at a time" lock?
        // Or just ID-based JSON communication.
        // Let's go with: SPAWN NEW for now to avoid complexity of stream parsing and concurrency. 
        // It might be slow (loading models), but it's robust.
        // Wait, loading Whisper model takes 5 seconds. That makes the interview laggy.
        // We MUST use persistent process.
        // Simplified Persistent Manager:
        // We will assume 1 user for the demo. 
        // We attach including a UUID in request and waiting for response with same UUID?
        // My python script didn't implement UUID echo.
        // Let's modify the flow to just spawn new for now. 
        // User said "proceed first", maybe they accept lag?
        // OR: Use 'py' shell just for TTS (fast).
        // For Whisper, 5s lag is painful.
        // Let's try to stick to the single shared process and assume sequential usage for this demo (1 generic user).
        const responseHandler = (chunk) => {
            const lines = chunk.toString().split('\n');
            for (const line of lines) {
                if (!line.trim())
                    continue;
                try {
                    const json = JSON.parse(line);
                    // Check if it's an error or result
                    resolve(json);
                    process.stdout.removeListener('data', responseHandler);
                    return; // Done
                }
                catch (e) {
                    // console.log("Partial data or non-JSON:", line);
                }
            }
        };
        process.stdout.on('data', responseHandler);
        process.stdin.write(JSON.stringify(data) + "\n");
    });
};
exports.processAudio = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.file) {
        throw new AppError_1.AppError('No audio file uploaded', 400);
    }
    const audioPath = req.file.path;
    // 1. Transcribe
    // console.log("Transcribing...");
    const transResult = yield sendToPython({ action: 'transcribe', audioPath });
    if (transResult.error) {
        fs_1.default.unlinkSync(audioPath); // Clean up
        throw new AppError_1.AppError(`AI Error: ${transResult.error}`, 500);
    }
    const userText = transResult.text;
    // console.log("User said:", userText);
    // 2. Determine Next Question / Response
    // Mock logic: Just echo or simple progression
    // In real app, we query DB or LLM.
    const responseText = `You said: ${userText}. That is interesting. Let's move to the next question. Tell me about your experience with React hooks.`;
    // 3. TTS
    // console.log("Generating Audio...");
    const ttsResult = yield sendToPython({ action: 'tts', text: responseText });
    fs_1.default.unlinkSync(audioPath); // Clean up input
    if (ttsResult.error) {
        throw new AppError_1.AppError(`AI TTS Error: ${ttsResult.error}`, 500);
    }
    res.json({
        transcript: userText,
        botText: responseText,
        audio: ttsResult.audio // Base64 mp3
    });
}));
exports.getWelcomeMessage = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const text = "Welcome to the AI Interview. I am your interviewer today. Please briefly introduce yourself.";
    const ttsResult = yield sendToPython({ action: 'tts', text });
    res.json({
        text,
        audio: ttsResult.audio
    });
}));
