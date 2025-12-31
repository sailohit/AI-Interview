import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { Question } from "../types";
import { questionService } from "../services/questionService";

interface TechnicalContextType {
    questions: Question[];
    isLoading: boolean;
    error: string | null;
    addQuestion: (question: Omit<Question, "id" | "version">) => Promise<void>;
    updateQuestion: (id: string, updates: Partial<Omit<Question, "id" | "version">>) => Promise<void>;
    deleteQuestion: (id: string) => Promise<void>;
    bulkUploadQuestions: (newQuestions: Omit<Question, "id" | "version">[]) => Promise<void>;
}

const TechnicalContext = createContext<TechnicalContextType | undefined>(undefined);

export function TechnicalProvider({ children }: { children: ReactNode }) {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchQuestions = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await questionService.getAll();
            setQuestions(data);
        } catch (err) {
            console.error(err);
            setError("Could not load questions. Check backend connection.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchQuestions();
    }, []);

    const addQuestion = async (data: Omit<Question, "id" | "version">) => {
        try {
            const newQuestion = await questionService.create({ ...data, version: 1 });
            setQuestions(prev => [newQuestion, ...prev]);
        } catch (err) {
            console.error(err);
            alert("Error adding question");
        }
    };

    const updateQuestion = async (id: string, updates: Partial<Omit<Question, "id" | "version">>) => {
        try {
            await questionService.update(id, updates);
            // Optimistic or manual local update
            setQuestions(prev => prev.map(q => q.id === id ? { ...q, ...updates } : q));
        } catch (err) {
            console.error(err);
            alert("Error updating question");
        }
    };

    const deleteQuestion = async (id: string) => {
        try {
            await questionService.delete(id);
            setQuestions(prev => prev.filter(q => q.id !== id));
        } catch (err) {
            console.error(err);
            alert("Error deleting question");
        }
    };

    const bulkUploadQuestions = async (newQuestions: Omit<Question, "id" | "version">[]) => {
        try {
            for (const q of newQuestions) {
                await addQuestion(q);
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <TechnicalContext.Provider value={{ questions, isLoading, error, addQuestion, updateQuestion, deleteQuestion, bulkUploadQuestions }}>
            {children}
        </TechnicalContext.Provider>
    );
}

export function useTechnical() {
    const context = useContext(TechnicalContext);
    if (context === undefined) {
        throw new Error("useTechnical must be used within a TechnicalProvider");
    }
    return context;
}
