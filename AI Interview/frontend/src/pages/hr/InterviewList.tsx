import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar as CalendarIcon, Video, Clock, User, List, CheckCircle, X } from "lucide-react";
import { useHR } from "../../context/HRContext";
import { Card, CardContent } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

export default function InterviewList() {
    const { interviews, completeInterview } = useHR();
    const scheduledInterviews = interviews.filter(i => i.status === "Scheduled");
    const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

    // Completion Modal State
    const [selectedInterviewId, setSelectedInterviewId] = useState<string | null>(null);
    const [score, setScore] = useState("");
    const [feedback, setFeedback] = useState("");

    const handleComplete = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedInterviewId) {
            completeInterview(selectedInterviewId, Number(score), feedback);
            setSelectedInterviewId(null);
            setScore("");
            setFeedback("");
        }
    };

    // Calendar Helpers
    const getDaysInMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };
    const currentDate = new Date();
    const daysInMonth = getDaysInMonth(currentDate);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                        Scheduled Interviews
                    </h1>
                    <p className="text-white/60 mt-1">Manage upcoming technical and behavioral rounds.</p>
                </div>
                <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
                    <button
                        onClick={() => setViewMode("list")}
                        className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-primary text-white' : 'text-white/50 hover:text-white'}`}
                    >
                        <List size={20} />
                    </button>
                    <button
                        onClick={() => setViewMode("calendar")}
                        className={`p-2 rounded-md transition-all ${viewMode === 'calendar' ? 'bg-primary text-white' : 'text-white/50 hover:text-white'}`}
                    >
                        <CalendarIcon size={20} />
                    </button>
                </div>
            </div>

            {viewMode === "list" ? (
                // LIST VIEW
                scheduledInterviews.length === 0 ? (
                    <div className="text-center py-20 bg-white/5 border border-white/10 rounded-xl border-dashed">
                        <CalendarIcon className="mx-auto h-12 w-12 text-white/20 mb-4" />
                        <h3 className="text-lg font-medium text-white">No interviews scheduled</h3>
                        <p className="text-white/50">Schedule an interview from the Candidates page.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {scheduledInterviews.map((interview, index) => (
                            <motion.div
                                key={interview.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card className="hover:border-primary/50 transition-colors group">
                                    <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
                                                <CalendarIcon size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white">{interview.candidateName}</h3>
                                                <div className="flex flex-wrap gap-3 mt-1 text-sm text-white/60">
                                                    <span className="flex items-center gap-1.5">
                                                        <Clock size={14} />
                                                        {new Date(interview.dateTime).toLocaleDateString()} at {new Date(interview.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    <span className="flex items-center gap-1.5">
                                                        <Video size={14} /> {interview.type}
                                                    </span>
                                                    <span className="flex items-center gap-1.5">
                                                        <User size={14} /> {interview.duration} mins
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Button variant="outline" size="sm" onClick={() => setSelectedInterviewId(interview.id)}>
                                                <CheckCircle size={16} className="mr-2 text-emerald-400" /> Complete
                                            </Button>
                                            <Button size="sm" className="gap-2" onClick={() => window.open(interview.meetingLink, '_blank')}>
                                                <Video size={16} /> Join
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                )
            ) : (
                // CALENDAR VIEW
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <div className="grid grid-cols-7 gap-4 text-center mb-4 text-white/40 text-sm font-medium uppercase tracking-wider">
                        <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
                    </div>
                    <div className="grid grid-cols-7 gap-4">
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1;
                            // Simple mock match - will match day of ANY month for demo purposes
                            // In production this needs full date matching
                            const dayInterviews = scheduledInterviews.filter(int => new Date(int.dateTime).getDate() === day);

                            return (
                                <div key={day} className={`min-h-[100px] border border-white/5 rounded-lg p-2 ${dayInterviews.length > 0 ? 'bg-surface/50' : ''}`}>
                                    <div className="text-white/30 text-xs mb-2">{day}</div>
                                    {dayInterviews.map(int => (
                                        <div key={int.id} className="text-xs bg-primary/20 text-primary rounded px-1.5 py-1 mb-1 truncate cursor-pointer hover:bg-primary/30"
                                            title={`${int.candidateName} - ${new Date(int.dateTime).toLocaleTimeString()}`}
                                        >
                                            {new Date(int.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {int.candidateName}
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Complete Modal */}
            <AnimatePresence>
                {selectedInterviewId && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-background border border-white/10 rounded-xl w-full max-w-md p-6 shadow-2xl"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold">Complete Interview</h2>
                                <button onClick={() => setSelectedInterviewId(null)}><X className="text-white/50 hover:text-white" /></button>
                            </div>
                            <form onSubmit={handleComplete} className="space-y-4">
                                <div>
                                    <label className="block text-sm text-white/60 mb-1">Score (0-100)</label>
                                    <Input
                                        type="number"
                                        min="0"
                                        max="100"
                                        required
                                        value={score}
                                        onChange={e => setScore(e.target.value)}
                                        placeholder="e.g. 85"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-white/60 mb-1">Feedback</label>
                                    <textarea
                                        required
                                        className="w-full h-24 bg-black/20 border border-white/10 rounded-md p-3 text-sm focus:outline-none focus:border-primary"
                                        value={feedback}
                                        onChange={e => setFeedback(e.target.value)}
                                        placeholder="Enter detailed feedback..."
                                    />
                                </div>
                                <Button type="submit" className="w-full">Submit Result</Button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
