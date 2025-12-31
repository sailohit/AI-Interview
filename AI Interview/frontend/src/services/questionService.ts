import { api } from './api';
import type { Question } from '../types';

export const questionService = {
    getAll: async (filters?: { technology?: string; complexity?: string }) => {
        const params = new URLSearchParams();
        if (filters?.technology && filters.technology !== 'All') params.append('technology', filters.technology);
        if (filters?.complexity && filters.complexity !== 'All') params.append('complexity', filters.complexity);

        return api.get<Question[]>(`/questions?${params.toString()}`);
    },

    create: async (question: Omit<Question, 'id'>) => {
        return api.post<Question>('/questions', question);
    },

    update: async (id: string, question: Partial<Question>) => {
        return api.put<{ message: string }>(`/questions/${id}`, question);
    },

    delete: async (id: string) => {
        return api.delete<{ message: string }>(`/questions/${id}`);
    }
};
