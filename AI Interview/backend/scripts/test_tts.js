const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const scriptPath = path.join(__dirname, '../python/ai_engine.py');
console.log(`Spawning Python script at: ${scriptPath}`);

// Try 'py' first (common on Windows), then 'python'
const pythonCommand = 'py';

const pythonProcess = spawn(pythonCommand, [scriptPath]);

pythonProcess.stdout.on('data', (data) => {
    const lines = data.toString().split('\n');
    for (const line of lines) {
        if (!line.trim()) continue;
        try {
            const json = JSON.parse(line);
            if (json.audio) {
                console.log('SUCCESS: Audio received, base64 length:', json.audio.length);
                const buffer = Buffer.from(json.audio, 'base64');
                const outputPath = path.join(__dirname, 'test_output.mp3');
                fs.writeFileSync(outputPath, buffer);
                console.log(`Saved audio file to: ${outputPath}`);
                console.log(`File size: ${buffer.length} bytes`);
                process.exit(0);
            } else if (json.error) {
                console.error('ERROR from Python:', json.error);
                process.exit(1);
            } else {
                console.log('Received unknown JSON:', json);
            }
        } catch (e) {
            console.log('Non-JSON output:', line);
        }
    }
});

pythonProcess.stderr.on('data', (data) => {
    console.error(`Python sTDERR: ${data}`);
});

pythonProcess.on('error', (err) => {
    console.error('Failed to start Python process:', err);
});

pythonProcess.on('close', (code) => {
    if (code !== 0) {
        console.log(`Python process exited with code ${code}`);
    }
});

// Send TTS request
const payload = JSON.stringify({ action: 'tts', text: 'Hello, this is a test of the audio system.' });
console.log('Sending payload:', payload);
pythonProcess.stdin.write(payload + '\n');
