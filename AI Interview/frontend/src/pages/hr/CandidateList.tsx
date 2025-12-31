import { motion } from "framer-motion";
import { MoreVertical, Calendar, FileText } from "lucide-react";
import type { Candidate } from "../../types";

interface CandidateListProps {
    candidates: Candidate[];
    onSchedule: (candidate: Candidate) => void;
}

const statusColors = {
    'Registered': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'Interview Scheduled': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    'Interview Completed': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    'Selected': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'Rejected': 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function CandidateList({ candidates, onSchedule }: CandidateListProps) {
    return (
        <div className="space-y-4">
            {candidates.length === 0 ? (
                <div className="text-center py-10 text-white/40 border border-dashed border-white/10 rounded-lg">
                    No candidates found. Add one to get started.
                </div>
            ) : (
                candidates.map((candidate, index) => (
                    <motion.div
                        key={candidate.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group flex flex-col md:flex-row md:items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
                    >
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                                {candidate.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </div>
                            <div>
                                <h3 className="font-semibold text-white">{candidate.name}</h3>
                                <p className="text-sm text-white/50">{candidate.email} • {candidate.phone}</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-white/70">{candidate.technology}</span>
                                    <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-white/70">{candidate.experience}y Exp</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 md:mt-0 flex items-center gap-4">
                            <span className={`text-xs px-3 py-1 rounded-full border ${statusColors[candidate.status as keyof typeof statusColors] || 'bg-white/10'}`}>
                                {candidate.status}
                            </span>

                            <div className="flex items-center gap-2">
                                {candidate.status === 'Registered' && (
                                    <button
                                        onClick={() => onSchedule(candidate)}
                                        className="p-2 rounded-full bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
                                        title="Schedule Interview"
                                    >
                                        <Calendar size={18} />
                                    </button>
                                )}
                                <button className="p-2 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-colors">
                                    <FileText size={18} />
                                </button>
                                <button className="p-2 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-colors">
                                    <MoreVertical size={18} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))
            )}
        </div>
    );
}
