import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Calendar, Video, Loader2 } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import type { Candidate, Interview } from "../../types";

interface InterviewSchedulerProps {
    candidates: Candidate[];
    preSelectedCandidateId?: string;
    onSchedule: (data: Omit<Interview, "id" | "status">) => Promise<void>;
    isOpen: boolean;
    onClose: () => void;
}

export default function InterviewScheduler({ candidates, preSelectedCandidateId, onSchedule, isOpen, onClose }: InterviewSchedulerProps) {
    const [formData, setFormData] = useState({
        candidateId: "",
        date: "",
        time: "",
        duration: "60",
        type: "Technical",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (preSelectedCandidateId) {
            setFormData(prev => ({ ...prev, candidateId: preSelectedCandidateId }));
        }
    }, [preSelectedCandidateId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.candidateId || !formData.date || !formData.time) return;

        setIsSubmitting(true);

        // Mock link generation
        const mockLink = `https://meet.ai-avatar.com/${Math.random().toString(36).substring(7)}`;
        const candidate = candidates.find(c => c.id === formData.candidateId);

        if (!candidate) return;

        try {
            await onSchedule({
                candidateId: formData.candidateId,
                candidateName: candidate.name,
                dateTime: `${formData.date}T${formData.time}`,
                duration: parseInt(formData.duration),
                type: formData.type as any,
                meetingLink: mockLink
            });
            onClose();
            // Reset form but keep defaults
            setFormData({ candidateId: "", date: "", time: "", duration: "60", type: "Technical" });
        } catch (error) {
            console.error("Scheduling failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-lg bg-[#0f0c29] border border-white/10 rounded-xl shadow-neon overflow-hidden flex flex-col"
            >
                <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Calendar className="text-primary" /> Schedule Interview
                    </h2>
                    <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/70">Candidate</label>
                        <Select
                            value={formData.candidateId}
                            onChange={e => setFormData({ ...formData, candidateId: e.target.value })}
                            disabled={!!preSelectedCandidateId}
                        >
                            <option value="">Select Candidate</option>
                            {candidates.filter(c => c.status === 'Registered').map(c => (
                                <option key={c.id} value={c.id}>{c.name} ({c.technology})</option>
                            ))}
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/70">Date</label>
                            <Input
                                type="date"
                                value={formData.date}
                                onChange={e => setFormData({ ...formData, date: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/70">Time</label>
                            <Input
                                type="time"
                                value={formData.time}
                                onChange={e => setFormData({ ...formData, time: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/70">Duration (Min)</label>
                            <Select
                                value={formData.duration}
                                onChange={e => setFormData({ ...formData, duration: e.target.value })}
                            >
                                <option value="30">30 Minutes</option>
                                <option value="45">45 Minutes</option>
                                <option value="60">60 Minutes</option>
                                <option value="90">90 Minutes</option>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/70">Type</label>
                            <Select
                                value={formData.type}
                                onChange={e => setFormData({ ...formData, type: e.target.value })}
                            >
                                <option value="Technical">Technical Round</option>
                                <option value="Behavioral">Behavioral / HR</option>
                                <option value="System Design">System Design</option>
                            </Select>
                        </div>
                    </div>

                    <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                            <Video size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-white">AI Interviewer Ready</p>
                            <p className="text-xs text-white/50">A unique link will be generated automatically.</p>
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting || !formData.candidateId}>
                            {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : "Confirm Schedule"}
                        </Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
