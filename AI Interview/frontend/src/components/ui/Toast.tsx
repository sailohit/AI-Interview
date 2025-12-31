import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import clsx from 'clsx'; // Assuming clsx is available based on package.json

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
    id: string;
    message: string;
    type: ToastType;
    onClose: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ id, message, type, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose(id);
        }, 5000);
        return () => clearTimeout(timer);
    }, [id, onClose]);

    const styles = {
        success: 'bg-green-100 text-green-800 border-green-200',
        error: 'bg-red-100 text-red-800 border-red-200',
        info: 'bg-blue-100 text-blue-800 border-blue-200',
        warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    };

    return (
        <div className={clsx(
            "fixed bottom-4 right-4 flex items-center p-4 mb-4 rounded-lg shadow-lg border animate-slide-in",
            styles[type]
        )}>
            <div className="text-sm font-normal">{message}</div>
            <button
                type="button"
                className="ml-4 -mx-1.5 -my-1.5 rounded-lg p-1.5 inline-flex h-8 w-8 hover:bg-white hover:bg-opacity-20"
                onClick={() => onClose(id)}
            >
                <span className="sr-only">Close</span>
                <X className="w-4 h-4" />
            </button>
        </div>
    );
};
