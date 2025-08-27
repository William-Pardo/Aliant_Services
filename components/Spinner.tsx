import React from 'react';

const Spinner: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
    const sizeClasses = {
        sm: 'h-5 w-5 border-2',
        md: 'h-8 w-8 border-4',
        lg: 'h-12 w-12 border-4',
    };
    return (
        <div 
            className={`animate-spin rounded-full border-aliant-coral border-t-transparent ${sizeClasses[size]}`}
            role="status"
            aria-live="polite"
        >
           <span className="sr-only">Cargando...</span> 
        </div>
    );
};

export default Spinner;
