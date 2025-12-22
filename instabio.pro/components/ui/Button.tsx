import { ButtonHTMLAttributes, forwardRef } from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', isLoading, children, disabled, ...props }, ref) => {

        const variants = {
            primary: "bg-white text-black hover:bg-zinc-200 border-transparent",
            secondary: "bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-700",
            outline: "bg-transparent border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700",
            ghost: "bg-transparent border-transparent text-zinc-400 hover:text-white hover:bg-white/5"
        };

        return (
            <button
                ref={ref}
                disabled={disabled || isLoading}
                className={`
          relative w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all
          border active:scale-95 disabled:opacity-70 disabled:pointer-events-none
          ${variants[variant]}
          ${className}
        `}
                {...props}
            >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {children}
            </button>
        );
    }
);

Button.displayName = "Button";
