import { CheckCircle, Clock } from "lucide-react";
import { useHR } from "../../context/HRContext";
import { Card, CardContent } from "../../components/ui/Card";

export default function ReportsPage() {
    const { interviews, candidates } = useHR();

    const completedInterviews = interviews.filter(i => i.status === "Completed");
    const pendingCandidates = candidates.filter(c => c.status === "Registered" || c.status === "Interview Scheduled");

    const getScoreColor = (score?: number) => {
        if (!score) return "text-white/50";
        if (score >= 80) return "text-emerald-400";
        if (score >= 60) return "text-yellow-400";
        return "text-red-400";
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                    Reports & Insights
                </h1>
                <p className="text-white/60 mt-1">Track interview performance and candidate pipeline.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Completed Interviews */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <CheckCircle className="text-emerald-400" size={20} />
                        Completed Interviews
                    </h2>
                    {completedInterviews.length === 0 ? (
                        <Card className="bg-white/5 border-dashed">
                            <CardContent className="py-10 text-center text-white/40">
                                No interviews completed yet.
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-3">
                            {completedInterviews.map((interview) => (
                                <Card key={interview.id} className="bg-surface/50 hover:bg-surface transition-colors">
                                    <CardContent className="p-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h3 className="font-bold">{interview.candidateName}</h3>
                                                <p className="text-xs text-white/50">{interview.type} • {new Date(interview.dateTime).toLocaleDateString()}</p>
                                            </div>
                                            <div className={`text-xl font-bold ${getScoreColor(interview.score)}`}>
                                                {interview.score}%
                                            </div>
                                        </div>
                                        <p className="text-sm text-white/70 bg-black/20 p-2 rounded border border-white/5">
                                            "{interview.feedback}"
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {/* Pending Candidates */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Clock className="text-yellow-400" size={20} />
                        Pending candidates
                    </h2>
                    <p className="text-sm text-white/40 -mt-3 mb-4">Candidates yet to complete the exam</p>

                    {pendingCandidates.length === 0 ? (
                        <Card className="bg-white/5 border-dashed">
                            <CardContent className="py-10 text-center text-white/40">
                                No pending candidates.
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-3">
                            {pendingCandidates.map((candidate) => (
                                <Card key={candidate.id} className="bg-surface/30 border-white/5">
                                    <CardContent className="p-4 flex items-center justify-between">
                                        <div>
                                            <h3 className="font-medium">{candidate.name}</h3>
                                            <p className="text-xs text-white/50">{candidate.technology}</p>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-full border ${candidate.status === 'Registered'
                                            ? 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                                            : 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                                            }`}>
                                            {candidate.status}
                                        </span>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
