# AI Interview Application - Architecture Overview

## 1. System Overview
The **AI Interview Application** is a full-stack automated interviewing platform. It simulates a Human-to-Human technical interview using Artificial Intelligence.

The system allows:
1.  **Candidates** to register and take an interview via video/audio.
2.  **AI Interviewer** to ask questions relevant to the candidate's skills (e.g., React, Node.js).
3.  **Real-time Interaction** where the candidate speaks, the AI listens (transcribes), thinks (logic), and responds (TTS).
4.  **Admins/HR** to view results and scores.

## 2. Technology Stack

### Frontend (Client)
- **Framework**: React (TypeScript) + Vite
- **Styling**: Tailwind CSS
- **Media**: WebRTC (getUserMedia) for Camera/Mic access.
- **Speech**:
    - **Recording**: MediaRecorder API.
    - **TTS**: Web Speech API (`window.speechSynthesis`) for zero-latency responses.

### Backend (Server)
- **Runtime**: Node.js + Express
- **Database**: SQLite (Stored locally in `backend/database.sqlite`)
- **Process Management**: Native Node.js `child_process` to manage Python.

### AI Engine (The Brain)
- **Language**: Python 3.11
- **Speech-to-Text (STT)**: OpenAI Whisper (`tiny` model for CPU efficiency).
- **Communication**: Standard Input/Output (stdio) pipeline between Node.js and Python.
- **Persistence**: The Python process stays alive to avoid model reloading time.

## 3. Architecture Diagrams

### High-Level Data Flow

```mermaid
graph TD
    User[Candidate] -- Speaks --> Browser
    Browser -- Sends Audio (WAV/WebM) --> NodeServer[Node.js Backend]
    
    subgraph "Backend System"
        NodeServer -- Queues Request --> PythonProcess[Persistent Python AI]
        PythonProcess -- Transcribes Audio --> WhisperModel[Whisper (Tiny)]
        PythonProcess -- Returns Text --> NodeServer
        
        NodeServer -- Fetches Profile --> Database[(SQLite)]
        Database -- Returns Tech/Questions --> NodeServer
    end
    
    NodeServer -- Returns Text Response --> Browser
    Browser -- TTS (Web Speech API) --> User
```

## 4. Key Workflows

### A. The "Listening" Phase
1.  Frontend records audio blobs (15s chunks or until silence).
2.  Sends `POST /api/ai-interview/process` with `audio` file and `interviewId`.
3.  Backend receives file -> pushes task to **Python Queue**.

### B. The "Thinking" Phase (Optimized)
1.  **Python Script** (`ai_engine.py`) receives file path.
2.  Runs `model.transcribe()` (approx 0.5 - 2s on CPU).
3.  Returns pure text transcript.
4.  **Node Controller** (`aiInterviewController.ts`) calls Database.
5.  Lookups up Candidate's Technology (e.g., "React").
6.  Selects a random question from `questions` table for that tech.

### C. The "Speaking" Phase (Zero Latency)
1.  Backend returns JSON: `{ transcript: "...", botText: "Next question..." }`.
2.  **Frontend** receives JSON.
3.  Frontend calls `window.speechSynthesis.speak()` immediately.
4.  User hears the voice instantly.

## 5. Database Schema
- **Users**: Admin/HR accounts.
- **Candidates**: Applicants info (Name, Email, Technology).
- **Interviews**: Links a Candidate to a time/status.
- **Questions**: Bank of technical questions tagged by `technology`.
