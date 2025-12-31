import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "./Button";

interface DialogProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    maxWidth?: "sm" | "md" | "lg" | "xl";
}

const Dialog = ({ isOpen, onClose, title, children, maxWidth = "md" }: DialogProps) => {
    const maxWidths = {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
        xl: "max-w-xl",
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    {/* Dialog Panel */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ duration: 0.2 }}
                        className={cn(
                            "relative w-full rounded-xl bg-[#1e1b4b] border border-white/10 shadow-2xl p-6 overflow-hidden",
                            maxWidths[maxWidth]
                        )}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between mb-4">
                            {title && (
                                <h2 className="text-xl font-semibold text-white tracking-tight">{title}</h2>
                            )}
                            <Button variant="ghost" size="sm" onClick={onClose} className="rounded-full p-2 h-8 w-8 hover:bg-white/10">
                                <X size={16} />
                            </Button>
                        </div>

                        {/* Content */}
                        <div className="relative">
                            {children}
                        </div>

                        {/* Decorative Glow */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export { Dialog };
