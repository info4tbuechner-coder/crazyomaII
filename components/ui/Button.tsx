
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ 
    children, 
    variant = 'primary', 
    size = 'md', 
    isLoading = false, 
    className = '', 
    ...props 
}) => {
    const baseClasses = 'inline-flex items-center justify-center font-bold rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all duration-150 active:scale-[0.97] hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 disabled:active:scale-100';

    const variantClasses = {
        primary: 'text-white bg-gradient-to-br from-purple-500 via-purple-600 to-pink-500 hover:brightness-110 focus:ring-purple-500 shadow-md shadow-purple-900/10',
        secondary: 'text-slate-200 bg-slate-800/40 border border-slate-700 hover:bg-slate-755/50 hover:border-slate-650 focus:ring-purple-500',
        danger: 'text-white bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 focus:ring-red-500 shadow-md shadow-red-950/10',
    };

    const sizeClasses = {
        sm: 'px-4 py-2 text-xs',
        md: 'px-5 py-2.5 text-sm',
        lg: 'px-7 py-3.5 text-base',
    };

    return (
        <button
            className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? (
                <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Wird bearbeitet...
                </>
            ) : (
                children
            )}
        </button>
    );
};

export default Button;
