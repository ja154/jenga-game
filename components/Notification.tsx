
import React, { useState, useEffect } from 'react';

interface NotificationProps {
    message: string;
}

export const Notification: React.FC<NotificationProps> = ({ message }) => {
    const [animationClass, setAnimationClass] = useState('animate-slide-up');

    useEffect(() => {
        const timer = setTimeout(() => {
            setAnimationClass('animate-fade-out');
        }, 2200);

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className={`bg-black/80 text-white py-3 px-6 rounded-lg text-sm shadow-xl backdrop-blur-sm ${animationClass}`}>
            {message}
        </div>
    );
};
