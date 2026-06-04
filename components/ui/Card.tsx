
import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    padding?: 'sm' | 'md' | 'lg';
}

const Card: React.FC<CardProps> = ({ children, className = '', padding = 'md' }) => {
    const paddingClasses = {
        sm: 'p-4 sm:p-5',
        md: 'p-6 sm:p-7',
        lg: 'p-6 sm:p-8 md:p-10',
    };

    return (
        <div className={`bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl shadow-xl shadow-slate-950/40 relative overflow-hidden transition-all duration-300 ${paddingClasses[padding]} ${className}`}>
            {children}
        </div>
    );
};

export default Card;
