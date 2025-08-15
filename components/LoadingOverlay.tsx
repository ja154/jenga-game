
import React from 'react';

interface LoadingOverlayProps {
    isActive: boolean;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ isActive }) => {
    if (!isActive) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[9999]">
            <div className="w-16 h-16 border-4 border-white/10 border-t-white rounded-full animate-spin"></div>
        </div>
    );
};
