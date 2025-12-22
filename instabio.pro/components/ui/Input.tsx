import { forwardRef } from "react";


// Let's assume we don't have cn utility yet, so I'll implement a simple version or just use straight template literals for now to reduce dependencies. 
// Actually, it's safer to stick to template literals if I don't want to create a utils file right now, but a utils file is good practice.
// I'll create a simple input for now.

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, icon, ...props }, ref) => {
        return (
            <div className="w-full space-y-2">
                {label && (
                    <label className="text-sm font-medium text-zinc-300 ml-1">
                        {label}
                    </label>
                )}
                <div className="relative group">
                    {icon && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-primary transition-colors">
                            {icon}
                        </div>
                    )}
                    <input
                        ref={ref}
                        className={`
              w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 
              text-white placeholder:text-zinc-600 outline-none transition-all
              focus:border-primary/50 focus:ring-4 focus:ring-primary/10
              disabled:opacity-50 disabled:cursor-not-allowed
              ${icon ? 'pl-10' : ''}
              ${error ? 'border-red-500/50 focus:border-red-500/50 focus:ring-red-500/10' : ''}
              ${className}
            `}
                        {...props}
                    />
                </div>
                {error && (
                    <p className="text-xs text-red-400 ml-1 animate-fade-in">
                        {error}
                    </p>
                )}
            </div>
        );
    }
);

Input.displayName = "Input";
