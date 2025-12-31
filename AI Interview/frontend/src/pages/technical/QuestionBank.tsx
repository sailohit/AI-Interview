import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Edit, Trash2, X } from "lucide-react";
import { useTechnical } from "../../context/TechnicalContext";
import { Card, CardContent } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import type { Question } from "../../types";

export default function QuestionBank() {
    const { questions, addQuestion, updateQuestion, deleteQuestion } = useTechnical();

    // Filters
    const [searchQuery, setSearchQuery] = useState("");
    const [techFilter, setTechFilter] = useState("All");
    const [complexityFilter, setComplexityFilter] = useState("All");

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<Partial<Question>>({
        text: "", type: "Text", technology: "Java", category: "", complexity: "Medium", correctAnswer: ""
    });

    const uniqueTechs = Array.from(new Set(questions.map(q => q.technology)));

    // Filter Logic
    const filteredQuestions = questions.filter(q => {
        const matchesSearch = q.text.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTech = techFilter === "All" || q.technology === techFilter;
        const matchesComplexity = complexityFilter === "All" || q.complexity === complexityFilter;
        return matchesSearch && matchesTech && matchesComplexity;
    });

    // Handlers
    const handleOpenModal = (question?: Question) => {
        if (question) {
            setEditingId(question.id);
            setFormData(question);
        } else {
            setEditingId(null);
            setFormData({ text: "", type: "Text", technology: "Java", category: "", complexity: "Medium", correctAnswer: "" });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingId) {
            updateQuestion(editingId, formData as Omit<Question, "id" | "version">);
        } else {
            addQuestion(formData as Omit<Question, "id" | "version">);
        }
        setIsModalOpen(false);
    };

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this question?")) {
            deleteQuestion(id);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                        Question Bank
                    </h1>
                    <p className="text-white/60">Manage technical questions and coding challenges.</p>
                </div>
                <Button onClick={() => handleOpenModal()} className="shadow-neon">
                    <Plus className="mr-2" size={18} /> Add Question
                </Button>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-l-4 border-l-primary relative overflow-hidden">
                    <CardContent className="pt-6">
                        <p className="text-white/60 text-sm">Total Questions</p>
                        <p className="text-3xl font-bold text-white mt-1">{questions.length}</p>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-secondary relative overflow-hidden">
                    <CardContent className="pt-6">
                        <p className="text-white/60 text-sm">Technologies Covered</p>
                        <p className="text-3xl font-bold text-white mt-1">{uniqueTechs.length}</p>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-accent relative overflow-hidden">
                    <CardContent className="pt-6">
                        <p className="text-white/60 text-sm">Hard Questions</p>
                        <p className="text-3xl font-bold text-white mt-1">{questions.filter(q => q.complexity === 'Hard').length}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters & List */}
            <div className="space-y-4">
                <div className="flex flex-col md:flex-row gap-4 bg-white/5 p-4 rounded-lg border border-white/10">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                        <Input
                            placeholder="Search questions..."
                            className="pl-10 bg-black/20 border-white/10"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <select
                            className="h-10 px-3 rounded-md bg-black/20 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                            value={techFilter}
                            onChange={e => setTechFilter(e.target.value)}
                        >
                            <option value="All">All Technologies</option>
                            {uniqueTechs.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <select
                            className="h-10 px-3 rounded-md bg-black/20 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                            value={complexityFilter}
                            onChange={e => setComplexityFilter(e.target.value)}
                        >
                            <option value="All">All Complexities</option>
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                        </select>
                    </div>
                </div>

                <div className="grid gap-4">
                    {filteredQuestions.map((question, index) => (
                        <motion.div
                            key={question.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <Card className="hover:border-primary/50 transition-colors group">
                                <CardContent className="p-6">
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={`px-2 py-0.5 rounded text-xs font-medium border ${question.complexity === 'Easy' ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10' :
                                                    question.complexity === 'Medium' ? 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10' :
                                                        'border-red-500/50 text-red-400 bg-red-500/10'
                                                    }`}>
                                                    {question.complexity}
                                                </span>
                                                <span className="px-2 py-0.5 rounded text-xs font-medium border border-blue-500/50 text-blue-400 bg-blue-500/10">
                                                    {question.technology}
                                                </span>
                                                <span className="text-white/40 text-xs">• {question.category}</span>
                                            </div>
                                            <h3 className="text-lg font-medium text-white mb-1">{question.text}</h3>
                                            <p className="text-sm text-white/50 line-clamp-2">{question.correctAnswer}</p>
                                        </div>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button variant="ghost" size="sm" onClick={() => handleOpenModal(question)}>
                                                <Edit size={16} />
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => handleDelete(question.id)} className="text-red-400 hover:text-red-300">
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-surface border border-white/10 rounded-xl w-full max-w-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold">{editingId ? 'Edit Question' : 'Add Question'}</h2>
                                <button onClick={() => setIsModalOpen(false)}><X className="text-white/50 hover:text-white" /></button>
                            </div>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-white/60 mb-1">Technology</label>
                                        <Input
                                            value={formData.technology}
                                            onChange={e => setFormData({ ...formData, technology: e.target.value })}
                                            placeholder="e.g. Java" required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-white/60 mb-1">Category</label>
                                        <Input
                                            value={formData.category}
                                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                                            placeholder="e.g. OOP" required
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-white/60 mb-1">Type</label>
                                        <select
                                            className="w-full h-10 px-3 rounded-md bg-black/20 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                            value={formData.type}
                                            onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                                        >
                                            <option value="Text">Text</option>
                                            <option value="Code">Code</option>
                                            <option value="Multiple Choice">Multiple Choice</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm text-white/60 mb-1">Complexity</label>
                                        <select
                                            className="w-full h-10 px-3 rounded-md bg-black/20 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                            value={formData.complexity}
                                            onChange={e => setFormData({ ...formData, complexity: e.target.value as any })}
                                        >
                                            <option value="Easy">Easy</option>
                                            <option value="Medium">Medium</option>
                                            <option value="Hard">Hard</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm text-white/60 mb-1">Question Text</label>
                                    <textarea
                                        className="w-full h-24 bg-black/20 border border-white/10 rounded-md p-3 text-sm focus:outline-none focus:border-primary"
                                        value={formData.text}
                                        onChange={e => setFormData({ ...formData, text: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-white/60 mb-1">Correct Answer / Model Solution</label>
                                    <textarea
                                        className="w-full h-24 bg-black/20 border border-white/10 rounded-md p-3 text-sm focus:outline-none focus:border-primary"
                                        value={formData.correctAnswer}
                                        onChange={e => setFormData({ ...formData, correctAnswer: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="flex justify-end gap-3 mt-6">
                                    <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                    <Button type="submit">{editingId ? 'Save Changes' : 'Create Question'}</Button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
