const { spawn } = require('child_process');
const path = require('path');

const scriptPath = path.join(__dirname, '../python/ai_engine.py');
console.log(`Spawning: py ${scriptPath}`);

const pythonProcess = spawn('py', [scriptPath]);
let buffer = '';

pythonProcess.stdout.on('data', (data) => {
    console.log(`STDOUT: ${data}`);
});

pythonProcess.stderr.on('data', (data) => {
    console.log(`STDERR: ${data}`);
});

pythonProcess.on('close', (code) => {
    console.log(`Exited with ${code}`);
});

const payload = JSON.stringify({
    action: 'tts',
    text: "Welcome to the AI Interview. I am your interviewer today. Please briefly introduce yourself."
});

console.log(`Sending: ${payload}`);
pythonProcess.stdin.write(payload + '\n');
