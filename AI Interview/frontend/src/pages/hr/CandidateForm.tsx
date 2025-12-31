import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, Upload, Check, Loader2 } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import type { Candidate } from "../../types";

interface CandidateFormProps {
    onSubmit: (data: Omit<Candidate, "id" | "status">) => Promise<void>;
    existingEmails: string[];
    existingPhones: string[];
    isOpen: boolean;
    onClose: () => void;
}

export default function CandidateForm({ onSubmit, existingEmails, existingPhones, isOpen, onClose }: CandidateFormProps) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        technology: "",
        experience: "",
        resume: null as File | null,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.name) newErrors.name = "Name is required";

        if (!formData.email) newErrors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Invalid email format";
        else if (existingEmails.includes(formData.email)) newErrors.email = "Candidate already registered (Email)";

        if (!formData.phone) newErrors.phone = "Phone is required";
        else if (existingPhones.includes(formData.phone)) newErrors.phone = "Candidate already registered (Phone)";

        if (!formData.technology) newErrors.technology = "Technology is required";
        if (!formData.experience) newErrors.experience = "Experience is required";


        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);
        try {
            await onSubmit({
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                technology: formData.technology,
                experience: formData.experience,
                resumeUrl: formData.resume ? URL.createObjectURL(formData.resume) : undefined // Mock upload
            });
            setFormData({ name: "", email: "", phone: "", technology: "", experience: "", resume: null });
            onClose();
        } catch (error) {
            console.error("Submission failed", error);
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
                className="w-full max-w-lg bg-[#0f0c29] border border-white/10 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
                    <h2 className="text-xl font-bold text-white">Register Candidate</h2>
                    <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/70">Full Name</label>
                        <Input
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="John Doe"
                            className={errors.name ? "border-red-500" : ""}
                        />
                        {errors.name && <p className="text-xs text-red-400">{errors.name}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/70">Email</label>
                            <Input
                                type="email"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                placeholder="john@example.com"
                                className={errors.email ? "border-red-500" : ""}
                            />
                            {errors.email && <p className="text-xs text-red-400">{errors.email}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/70">Phone</label>
                            <Input
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="+1 234 567 890"
                                className={errors.phone ? "border-red-500" : ""}
                            />
                            {errors.phone && <p className="text-xs text-red-400">{errors.phone}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/70">Technology</label>
                            <Select
                                value={formData.technology}
                                onChange={e => setFormData({ ...formData, technology: e.target.value })}
                                className={errors.technology ? "border-red-500" : ""}
                            >
                                <option value="">Select Stack</option>
                                <option value="React">React</option>
                                <option value="Node.js">Node.js</option>
                                <option value="Python">Python</option>
                                <option value="Java">Java</option>
                                <option value="DevOps">DevOps</option>
                            </Select>
                            {errors.technology && <p className="text-xs text-red-400">{errors.technology}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/70">Experience (Years/Level)</label>
                            <Input
                                value={formData.experience}
                                onChange={e => setFormData({ ...formData, experience: e.target.value })}
                                placeholder="e.g. 5 years, Senior"
                                className={errors.experience ? "border-red-500" : ""}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/70">Resume</label>
                        <div className="border-2 border-dashed border-white/10 rounded-lg p-6 flex flex-col items-center justify-center hover:bg-white/5 transition-colors cursor-pointer relative">
                            <input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={e => setFormData({ ...formData, resume: e.target.files?.[0] || null })}
                            />
                            {formData.resume ? (
                                <div className="flex items-center gap-2 text-emerald-400">
                                    <Check size={20} />
                                    <span className="text-sm font-medium">{formData.resume.name}</span>
                                </div>
                            ) : (
                                <>
                                    <Upload className="text-white/40 mb-2" size={24} />
                                    <span className="text-sm text-white/40">Drop resume here or click to upload</span>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : "Register Candidate"}
                        </Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
