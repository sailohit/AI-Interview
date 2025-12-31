import { Request, Response, NextFunction } from 'express';
import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import fs from 'fs';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';
import { query } from '../db';

// --- Persistent Process Manager ---

interface PendingRequest {
    resolve: (value: any) => void;
    reject: (reason?: any) => void;
}

let pythonProcess: ChildProcess | null = null;
const requestQueue: PendingRequest[] = [];
let isRestarting = false;

const startPythonProcess = () => {
    if (pythonProcess || isRestarting) return;

    console.log("--- SPAWNING PERSISTENT PYTHON PROCESS ---");
    const scriptPath = path.join(__dirname, '../../python/ai_engine.py');

    try {
        pythonProcess = spawn('py', [scriptPath]);

        // Handle Stdout (Responses)
        pythonProcess.stdout?.on('data', (data) => {
            const lines = data.toString().split('\n');
            for (const line of lines) {
                if (!line.trim()) continue;

                // If we have a pending request, resolve it
                if (requestQueue.length > 0) {
                    try {
                        // Try to find valid JSON in the line
                        // Sometimes debug logs might mix in
                        if (line.trim().startsWith('{')) {
                            const json = JSON.parse(line);
                            const req = requestQueue.shift();
                            if (req) req.resolve(json);
                        } else {
                            // Ignore non-json debug lines
                            console.log(`[Python Debug]: ${line}`);
                        }
                    } catch (e) {
                        console.error(`Failed to parse python response: ${line}`, e);
                        // Don't shift queue if it's garbage, 
                        // BUT if we don't shift, we might get stuck.
                        // Ideally we only resolve on valid JSON.
                        // Assuming the script prints ONE json line per request.
                    }
                }
            }
        });

        // Handle Stderr (Errors/Logs)
        pythonProcess.stderr?.on('data', (data) => {
            console.error(`[Python Stderr]: ${data}`);
        });

        // Handle Exit
        pythonProcess.on('close', (code) => {
            console.log(`!!! PYTHON PROCESS DIED (Code: ${code}) !!!`);
            pythonProcess = null;

            // Reject all pending requests
            while (requestQueue.length > 0) {
                const req = requestQueue.shift();
                if (req) req.reject(new Error("AI Process Crashed"));
            }

            // Optional: Auto-restart delay could be added here if needed
            // For now, next request will restart it.
        });

    } catch (err) {
        console.error("Failed to spawn python process:", err);
        pythonProcess = null;
    }
};

// Initialize immediately
startPythonProcess();

const sendToPython = (data: any): Promise<any> => {
    return new Promise((resolve, reject) => {
        // Ensure process is running
        if (!pythonProcess) {
            startPythonProcess();
        }

        if (!pythonProcess || !pythonProcess.stdin) {
            return reject(new Error("Failed to start AI Engine"));
        }

        // Add to queue
        requestQueue.push({ resolve, reject });

        // Send data
        try {
            const jsonStr = JSON.stringify(data) + "\n";
            pythonProcess.stdin.write(jsonStr);
        } catch (e) {
            // Remove from queue if write failed
            requestQueue.pop();
            reject(e);
        }
    });
};

// --- Controllers ---

export const getWelcomeMessage = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const text = "Welcome to the AI Interview. I am your interviewer today. Please briefly introduce yourself.";

    // Check Status via Ping (Optional, just to ensure it's alive for the very first user interaction)
    // await sendToPython({ action: 'ping' });

    res.json({
        text,
        // Audio handled by frontend
    });
});

export const processAudio = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
        throw new AppError('No audio file uploaded', 400);
    }

    const { interviewId } = req.body;
    const audioPath = req.file.path;

    // 1. Transcribe
    // This is the heavy operation (runs on Persistent Process)
    const transResult = await sendToPython({ action: 'transcribe', audioPath });

    // Clean up input file after transcription
    try {
        fs.unlinkSync(audioPath);
    } catch (e) { console.error("Failed to delete temp audio:", e); }

    if (transResult.error) {
        throw new AppError(`AI Error: ${transResult.error}`, 500);
    }

    const userText = transResult.text || "";

    // 2. Logic: Determine Next Question based on Candidate Tech
    let responseText = "";

    // Simple acknowledgment of user input
    // In a real system, we'd analyze if the user answered the PREVIOUS question correctly.
    // userText contains the answer.

    // Fetch Next Question from DB
    // We need to know the Candidate's technology.

    // Helper to get logic
    const getNextQuestion = async (intId: string): Promise<string> => {
        try {
            if (!intId) return "Tell me more about yourself.";

            // 1. Get Candidate Logic
            // Join interviews -> candidates
            const rows = await query(`
                SELECT c.technology, c.experience 
                FROM interviews i
                JOIN candidates c ON i.candidateId = c.id
                WHERE i.id = ?
            `, [intId]);

            if (!rows || rows.length === 0) return "Tell me about your background.";

            const { technology } = rows[0]; // e.g., "React" or "Node.js"

            if (!technology) return "What is your technical expertise?";

            // 2. Fetch a random question for this text
            // In a real app, we'd track "asked_questions" to avoid duplicates.
            const qRows = await query(`
                SELECT text FROM questions 
                WHERE technology LIKE ? 
                ORDER BY RANDOM() LIMIT 1
            `, [`%${technology}%`]);

            if (qRows && qRows.length > 0) {
                return qRows[0].text;
            } else {
                return `Tell me about your experience with ${technology}.`;
            }

        } catch (e) {
            console.error("Logic Error:", e);
            return "Could you describe your last project?";
        }
    };

    const nextQuestion = await getNextQuestion(interviewId);
    responseText = `Thanks. ${nextQuestion}`;

    // 3. TTS - Skipped (Frontend)

    res.json({
        transcript: userText,
        botText: responseText
    });
});
