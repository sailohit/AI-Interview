export interface Candidate {
    id: string;
    name: string;
    email: string;
    phone: string;
    technology: string;
    experience: string | number;
    status: 'Registered' | 'Interview Scheduled' | 'Interview Completed' | 'Selected' | 'Rejected';
    resumeUrl?: string;
}

export interface Interview {
    id: string;
    candidateId: string;
    candidateName: string;
    dateTime: string;
    duration: number; // minutes
    type: 'Technical' | 'Behavioral' | 'System Design';
    meetingLink: string;
    status: 'Scheduled' | 'Completed' | 'Cancelled';
    score?: number;
    feedback?: string;
}

export interface Question {
    id: string;
    text: string;
    type: 'Multiple Choice' | 'Text' | 'Code';
    options?: string[]; // For Multiple Choice
    correctAnswer: string; // Or model answer for text/code
    technology: string;
    category: string;
    complexity: 'Easy' | 'Medium' | 'Hard';
    version: number;
}
