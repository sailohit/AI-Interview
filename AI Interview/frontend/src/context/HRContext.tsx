import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { Candidate, Interview } from "../types";

interface HRContextType {
    candidates: Candidate[];
    interviews: Interview[];
    addCandidate: (candidate: Omit<Candidate, "id" | "status">) => void;
    scheduleInterview: (interview: Omit<Interview, "id" | "status">) => Promise<void>;
    updateCandidateStatus: (id: string, status: Candidate["status"]) => void;
    completeInterview: (id: string, score: number, feedback: string) => void;
}

const HRContext = createContext<HRContextType | undefined>(undefined);

export function HRProvider({ children }: { children: ReactNode }) {
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [interviews, setInterviews] = useState<Interview[]>([]);

    useEffect(() => {
        fetchCandidates();
        fetchInterviews();
    }, []);

    const fetchCandidates = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/candidates');
            if (res.ok) {
                const data = await res.json();
                setCandidates(data);
            }
        } catch (err) {
            console.error("Failed to fetch candidates", err);
        }
    };

    const fetchInterviews = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/interviews');
            if (res.ok) {
                const data = await res.json();
                setInterviews(data);
            }
        } catch (err) {
            console.error("Failed to fetch interviews", err);
        }
    };

    const addCandidate = async (candidateData: Omit<Candidate, "id" | "status">) => {
        try {
            const res = await fetch('http://localhost:5000/api/candidates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(candidateData)
            });
            if (res.ok) {
                const newCandidate = await res.json();
                setCandidates(prev => [newCandidate, ...prev]);
            }
        } catch (err) {
            console.error("Failed to add candidate", err);
        }
    };

    const scheduleInterview = async (data: Omit<Interview, "id" | "status">) => {
        try {
            const res = await fetch('http://localhost:5000/api/interviews/schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                const responseData = await res.json();
                // responseData.interview contains the new interview
                setInterviews(prev => [...prev, responseData.interview]);

                // Refresh candidates to show updated status
                fetchCandidates();
            } else {
                console.error("Failed to schedule interview");
            }
        } catch (err) {
            console.error("Error scheduling interview", err);
        }
    };

    const updateCandidateStatus = (id: string, status: Candidate["status"]) => {
        // Optimistic update, in real app should call API
        setCandidates(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    };

    const completeInterview = async (id: string, score: number, feedback: string) => {
        try {
            const res = await fetch(`http://localhost:5000/api/interviews/${id}/complete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ score, feedback })
            });

            if (res.ok) {
                setInterviews(prev => prev.map(i =>
                    i.id === id ? { ...i, status: "Completed", score, feedback } : i
                ));
            }
        } catch (err) {
            console.error("Failed to complete interview", err);
        }
    };

    return (
        <HRContext.Provider value={{ candidates, interviews, addCandidate, scheduleInterview, updateCandidateStatus, completeInterview }}>
            {children}
        </HRContext.Provider>
    );
}

export function useHR() {
    const context = useContext(HRContext);
    if (context === undefined) {
        throw new Error("useHR must be used within a HRProvider");
    }
    return context;
}
