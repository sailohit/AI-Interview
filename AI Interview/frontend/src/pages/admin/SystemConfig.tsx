import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Server, Mail, Zap, Save } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/Card";

export default function SystemConfig() {
    // Mock Data
    const [techStack, setTechStack] = useState(["Java", "Python", "React", "Node.js", "SQL", "Docker"]);
    const [newTech, setNewTech] = useState("");

    const [emailTemplate, setEmailTemplate] = useState(
        "Dear {candidate_name},\n\nYou have been invited to a {interview_type} interview.\n\nPlease click here to join: {link}\n\nBest regards,\nHR Team"
    );

    const addTech = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTech && !techStack.includes(newTech)) {
            setTechStack([...techStack, newTech]);
            setNewTech("");
        }
    };

    const removeTech = (tech: string) => {
        setTechStack(techStack.filter(t => t !== tech));
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                    System Configuration
                </h1>
                <p className="text-white/60 mt-1">Manage platform settings and content</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Tech Stack Config */}
                <Card className="h-full">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-primary/20 rounded-lg text-primary"><Server size={20} /></div>
                            <CardTitle>Technology Stack</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-white/40 mb-4">Define available technologies for questions and interviews.</p>

                        <form onSubmit={addTech} className="flex gap-2 mb-4">
                            <Input
                                placeholder="Add technology..."
                                value={newTech}
                                onChange={(e) => setNewTech(e.target.value)}
                                className="bg-black/20"
                            />
                            <Button type="submit" size="sm"><Plus size={16} /></Button>
                        </form>

                        <div className="flex flex-wrap gap-2">
                            <AnimatePresence>
                                {techStack.map((tech) => (
                                    <motion.div
                                        key={tech}
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.8, opacity: 0 }}
                                        className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm flex items-center gap-2 group hover:bg-primary/20 hover:border-primary/50 transition-colors"
                                    >
                                        {tech}
                                        <button
                                            onClick={() => removeTech(tech)}
                                            className="text-white/40 hover:text-red-400"
                                        >
                                            <X size={12} />
                                        </button>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </CardContent>
                </Card>

                {/* Complexity Levels (Static for demo) */}
                <Card className="h-full">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-secondary/20 rounded-lg text-secondary"><Zap size={20} /></div>
                            <CardTitle>Complexity Levels</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {["Beginner", "Intermediate", "Advanced", "Expert"].map((level, i) => (
                                <div key={level} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                                    <span className="font-medium">{level}</span>
                                    <span className="text-xs px-2 py-1 rounded bg-black/20 text-white/40">Weight: {i + 1}x</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Email Settings */}
                <Card className="lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-accent/20 rounded-lg text-accent"><Mail size={20} /></div>
                            <CardTitle>Email Templates</CardTitle>
                        </div>
                        <Button size="sm" variant="outline" className="gap-2"><Save size={14} /> Save Changes</Button>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <div className="p-3 rounded-lg bg-primary/20 border border-primary text-sm font-medium cursor-pointer">Interview Invitation</div>
                                <div className="p-3 rounded-lg bg-white/5 border border-transparent hover:bg-white/10 text-sm cursor-pointer text-white/60">Rejection Email</div>
                                <div className="p-3 rounded-lg bg-white/5 border border-transparent hover:bg-white/10 text-sm cursor-pointer text-white/60">Offer Letter</div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-xs text-white/40 uppercase font-bold tracking-wider mb-2 block">Template Content</label>
                                <textarea
                                    className="w-full h-48 rounded-lg bg-black/20 border border-white/10 p-4 text-sm font-mono text-white/80 focus:outline-none focus:border-accent/50 resize-none"
                                    value={emailTemplate}
                                    onChange={(e) => setEmailTemplate(e.target.value)}
                                />
                                <div className="mt-2 text-xs text-white/40">
                                    Available variables: <span className="text-accent">{`{candidate_name}`}</span>, <span className="text-accent">{`{interview_type}`}</span>, <span className="text-accent">{`{link}`}</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
