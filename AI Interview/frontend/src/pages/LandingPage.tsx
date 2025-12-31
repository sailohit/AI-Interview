
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Bot, CheckCircle, ArrowRight, Zap, Globe } from "lucide-react";
import { Button } from "../components/ui/Button";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-background flex flex-col font-sans">

            {/* Navbar */}
            <nav className="border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-50">
                <div className="container mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src="/logo.png" alt="Logo" className=" h-10 w-10 object-contain drop-shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
                            AI Interview Avatar
                        </span>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link to="/login">
                            <Button variant="ghost" className="hidden md:inline-flex">Technical Login</Button>
                        </Link>
                        <Link to="/login">
                            <Button className="shadow-neon">Get Started</Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-20 pb-32 overflow-hidden">
                {/* Background Elements */}
                <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-10 animate-pulse" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px] -z-10" />

                <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-cyan-400 mb-6">
                            <Zap size={14} fill="currentColor" />
                            <span>Next Generation Interviewing</span>
                        </div>
                        <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
                            The Future of <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-primary to-purple-500 animate-gradient-x">
                                Tech Hiring
                            </span>
                        </h1>
                        <p className="text-lg text-white/60 mb-8 max-w-xl">
                            Conduct technical interviews at scale with our hyper-realistic AI Avatar.
                            Assess coding skills, system design, and soft skills automatically.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link to="/login">
                                <Button size="lg" className="h-14 px-8 text-lg shadow-neon items-center gap-2">
                                    Try Demo <ArrowRight size={20} />
                                </Button>
                            </Link>
                            <Button variant="outline" size="lg" className="h-14 px-8 text-lg">
                                View Reports
                            </Button>
                        </div>

                        <div className="mt-12 flex items-center gap-6 text-white/40 text-sm">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="text-emerald-400" size={16} /> 24/7 Availability
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="text-emerald-400" size={16} /> Unbiased Evaluation
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="text-emerald-400" size={16} /> Instant Results
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="relative"
                    >
                        <div className="relative z-10 rounded-2xl border border-white/10 bg-surface/50 backdrop-blur-xl p-2 shadow-2xl skew-y-3 hover:skew-y-0 transition-transform duration-500">
                            <div className="rounded-xl overflow-hidden bg-black/40 aspect-video flex items-center justify-center relative">
                                {/* Pseudo AI Avatar UI */}
                                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-transparent to-black/60">
                                    <Bot size={80} className="text-cyan-400 drop-shadow-[0_0_20px_rgba(34,211,238,0.8)]" />
                                </div>
                                <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                                    <div className="h-2 flex-1 rounded-full bg-white/20 overflow-hidden">
                                        <div className="h-full w-2/3 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Decoration */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-2xl blur opacity-20 -z-10" />
                    </motion.div>
                </div>
            </section>

            {/* Grid Features */}
            <section className="py-24 border-t border-white/5 bg-black/20">
                <div className="container mx-auto px-6">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <h2 className="text-3xl font-bold mb-4">Why Choose AI Avatar?</h2>
                        <p className="text-white/60">Streamline your hiring process with advanced artificial intelligence that understands code and context.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { title: "Global Reach", icon: Globe, desc: "Interview candidates from anywhere, anytime without timezone conflicts." },
                            { title: "Deep Analysis", icon: Zap, desc: "Get detailed insights into code efficiency, complexity, and problem-solving patterns." },
                            { title: "Smart Avatar", icon: Bot, desc: "Our avatar interacts naturally, providing hints and clarifications just like a human." },
                        ].map((feature, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -10 }}
                                className="p-8 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/50 hover:bg-white/10 transition-all cursor-default"
                            >
                                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center text-primary mb-6">
                                    <feature.icon size={24} />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                <p className="text-white/60 leading-relaxed">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 border-t border-white/5 text-center text-white/40 text-sm">
                <p>&copy; 2025 AI Interview Avatar. All rights reserved.</p>
            </footer>
        </div>
    );
}
