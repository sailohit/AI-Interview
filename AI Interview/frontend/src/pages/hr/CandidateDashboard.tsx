import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Card, CardContent } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import CandidateList from "./CandidateList";
import CandidateForm from "./CandidateForm";
import InterviewScheduler from "./InterviewScheduler";
import type { Candidate, Interview } from "../../types";
import { useHR } from "../../context/HRContext";

export default function CandidateDashboard() {
    const { candidates, interviews, addCandidate, scheduleInterview } = useHR();

    // Modals
    const [isRegisterOpen, setIsRegisterOpen] = useState(false);
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    const [selectedCandidateId, setSelectedCandidateId] = useState<string | undefined>(undefined);

    // Filter
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [techFilter, setTechFilter] = useState("All");

    const uniqueTechs = Array.from(new Set(candidates.map(c => c.technology)));

    const handleRegister = async (data: Omit<Candidate, "id" | "status">) => {
        // Simulate API call
        await new Promise(r => setTimeout(r, 600));
        addCandidate(data);
    };

    const handleSchedule = async (data: Omit<Interview, "id" | "status">) => {
        // Simulate API call
        await new Promise(r => setTimeout(r, 800));
        scheduleInterview(data);
    };

    const openScheduler = (candidate?: Candidate) => {
        if (candidate) setSelectedCandidateId(candidate.id);
        else setSelectedCandidateId(undefined);
        setIsScheduleOpen(true);
    };

    const filteredCandidates = candidates.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.technology.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === "All" || c.status === statusFilter;
        const matchesTech = techFilter === "All" || c.technology === techFilter;
        return matchesSearch && matchesStatus && matchesTech;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                        Candidate Management
                    </h1>
                    <p className="text-white/60">Manage applications and schedule AI interviews.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => openScheduler()}>Schedule Interview</Button>
                    <Button onClick={() => setIsRegisterOpen(true)} className="shadow-neon">
                        <Plus className="mr-2" size={18} /> Register Candidate
                    </Button>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="border-l-4 border-l-primary relative overflow-hidden">
                    <CardContent className="pt-6">
                        <p className="text-white/60 text-sm">Active Candidates</p>
                        <p className="text-3xl font-bold text-white mt-1">{candidates.filter(c => c.status !== 'Rejected').length}</p>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-secondary relative overflow-hidden">
                    <CardContent className="pt-6">
                        <p className="text-white/60 text-sm">Interviews Scheduled</p>
                        <p className="text-3xl font-bold text-white mt-1">{interviews.filter(i => i.status === 'Scheduled').length}</p>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-accent relative overflow-hidden">
                    <CardContent className="pt-6">
                        <p className="text-white/60 text-sm">Offer Extended</p>
                        <p className="text-3xl font-bold text-white mt-1">{candidates.filter(c => c.status === 'Selected').length}</p>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-red-500 relative overflow-hidden">
                    <CardContent className="pt-6">
                        <p className="text-white/60 text-sm">Rejected</p>
                        <p className="text-3xl font-bold text-white mt-1">{candidates.filter(c => c.status === 'Rejected').length}</p>
                    </CardContent>
                </Card>
            </div>

            {/* List Section */}
            <div className="space-y-4">
                <div className="flex flex-col md:flex-row gap-4 bg-white/5 p-4 rounded-lg border border-white/10">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                        <Input
                            placeholder="Search candidates..."
                            className="pl-10 h-10 bg-black/20 border-white/10"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <select
                            className="h-10 px-3 rounded-md bg-black/20 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Registered">Registered</option>
                            <option value="Interview Scheduled">Scheduled</option>
                            <option value="Selected">Selected</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                        <select
                            className="h-10 px-3 rounded-md bg-black/20 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                            value={techFilter}
                            onChange={e => setTechFilter(e.target.value)}
                        >
                            <option value="All">All Tech</option>
                            {uniqueTechs.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                </div>

                <CandidateList
                    candidates={filteredCandidates}
                    onSchedule={openScheduler}
                />
            </div>

            {/* Modals */}
            <CandidateForm
                isOpen={isRegisterOpen}
                onClose={() => setIsRegisterOpen(false)}
                onSubmit={handleRegister}
                existingEmails={candidates.map(c => c.email)}
                existingPhones={candidates.map(c => c.phone)}
            />

            <InterviewScheduler
                isOpen={isScheduleOpen}
                onClose={() => setIsScheduleOpen(false)}
                onSchedule={handleSchedule}
                candidates={candidates}
                preSelectedCandidateId={selectedCandidateId}
            />
        </div>
    );
}
