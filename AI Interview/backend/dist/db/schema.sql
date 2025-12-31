CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    type TEXT NOT NULL,
    options TEXT, -- JSON string
    correct_answer TEXT,
    technology TEXT NOT NULL,
    category TEXT NOT NULL,
    complexity TEXT NOT NULL,
    version INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    password TEXT NOT NULL, -- Storing plaintext for demo as requested, but hash is better practice
    role TEXT NOT NULL CHECK (role IN ('Admin', 'HR', 'Technical')),
    status TEXT DEFAULT 'Active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin if not exists
-- Password is 'admin123' hashed
VALUES ('admin-id', 'admin', 'admin@example.com', '$2b$10$ozlTznmxfxKsvx6hSbKjHO7OO/hsqCv/QAkqNatpQmk2.M77G9IZem', 'Admin');

CREATE TABLE IF NOT EXISTS candidates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    technology TEXT,
    experience INTEGER,
    status TEXT DEFAULT 'Registered',
    resumeUrl TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS interviews (
    id TEXT PRIMARY KEY,
    candidateId TEXT NOT NULL,
    candidateName TEXT NOT NULL,
    dateTime TEXT NOT NULL,
    duration INTEGER NOT NULL,
    type TEXT NOT NULL,
    meetingLink TEXT NOT NULL,
    status TEXT DEFAULT 'Scheduled',
    score INTEGER DEFAULT 0,
    feedback TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(candidateId) REFERENCES candidates(id)
);

