# Developer Guide: Code Explained

This document explains the "How" of the codebase. It breaks down the most critical files and their logic.

---

## 1. Frontend: The Meeting Room
**File**: `frontend/src/pages/meeting/InterviewRoom.tsx`

This File is the "Heart" of the UI. It handles:
1.  **Camera/Mic Access**: Asking user permission.
2.  **Recording**: Capturing user speech.
3.  **Speaking**: Making the AI speak.

### Key Blocks

#### A. Speech-to-Text (Recording)
We don't use real-time streaming (which is complex). Instead, we record short "blobs" of audio.
```typescript
const startRecording = () => {
    // 1. Get the stream from the microphone
    const mediaRecorder = new MediaRecorder(streamRef.current);
    
    // 2. When recording stops, send the blob to backend
    mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        processAudio(blob); // <--- Triggers backend call
    };

    // 3. Start
    mediaRecorder.start();
};
```

#### B. Sending Audio to Backend
```typescript
const processAudio = async (audioBlob: Blob) => {
    const formData = new FormData();
    formData.append('audio', audioBlob); // Attach file
    formData.append('interviewId', roomId); // Attach Context (IMPORTANT for logic)

    // Call Node.js Server
    const res = await fetch('http://localhost:5000/api/ai-interview/process', {
        method: 'POST', 
        body: formData 
    });
};
```

#### C. Text-to-Speech (The AI Voice)
We use **Browser Native TTS** for immediate response.
```typescript
const speakText = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    // We try to pick a good English voice (Google US English)
    const voices = window.speechSynthesis.getVoices();
    // ... selection logic ...
    window.speechSynthesis.speak(utterance); // <--- Browser speaks immediately
};
```

---

## 2. Backend: The Controller
**File**: `backend/src/controllers/aiInterviewController.ts`

This file manages the "Brain". It sits between the User and the Python Script.

### Key Concepts

#### A. Persistent Process (The Queue)
To avoid loading the huge AI model (500MB+) every time, we keep it open.
```typescript
// 1. Queue to hold requests if multiple come in at once
const requestQueue: PendingRequest[] = [];

// 2. Spawn Python ONCE
const startPythonProcess = () => {
    pythonProcess = spawn('py', [scriptPath]);
    
    // 3. Listen for responses forever
    pythonProcess.stdout?.on('data', (data) => {
        // Parse JSON response from Python and resolve the pending promise
        // ...
    });
};
```

#### B. The Logic Flow
```typescript
export const processAudio = async (req, res) => {
    // 1. Send Audio to Python for Transcription
    const transResult = await sendToPython({ action: 'transcribe', audioPath });
    const userText = transResult.text;

    // 2. Logic: Database Lookup
    // Find out who the candidate is to ask relevant questions
    const rows = await query(`SELECT technology FROM ... WHERE id = ?`, [interviewId]);
    
    // 3. Pick a Question
    const qRows = await query(`SELECT text FROM questions WHERE technology LIKE ? ...`, [tech]);
    
    // 4. Return to Frontend
    res.json({ botText: qRows[0].text });
};
```

---

## 3. The Brain: Python AI
**File**: `backend/python/ai_engine.py`

This script does the heavy lifting (Machine Learning).

### Key Blocks

#### A. Loading Whisper
```python
def load_whisper():
    global model
    if model is None:
        import whisper
        # Load 'tiny' model. It is small and fast on CPU.
        # Only happens ONCE when the server starts.
        model = whisper.load_model("tiny")
    return model
```

#### B. The Infinite Loop
The script waits for JSON input, processes it, and prints JSON output.
```python
def main():
    # Read line-by-line from Node.js
    for line in sys.stdin:
        data = json.loads(line)
        
        if data['action'] == 'transcribe':
             # transcribe...
             print(json.dumps({"text": "Hello world"}))
             
        sys.stdout.flush() # CRITICAL: Sends data back to Node immediately
```

---

## 4. Database
**File**: `backend/src/db/schema.sql`

We use SQLite for simplicity (single file database).
- **candidates**: Stores skills (`technology`).
- **questions**: Stores technical questions mapped to `technology`.
- **interviews**: Links a candidate to a session.
