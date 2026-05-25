"use client";

import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading, children, disabled, ...props }, ref) => {
    const baseStyles = "font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-2";

    const variants = {
      primary: "bg-teal-600 hover:bg-teal-500 active:scale-98 text-white shadow-lg shadow-teal-600/10 hover:shadow-teal-600/20",
      secondary: "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200",
      danger: "bg-rose-50 hover:bg-rose-100 text-rose-650 border border-rose-200",
      ghost: "bg-transparent hover:bg-slate-100 text-slate-600",
    };

    const sizes = {
      sm: "text-xs px-3.5 py-1.5",
      md: "text-sm px-4 py-2.5",
      lg: "text-base py-3.5 px-4 w-full",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <span className="spinner w-4 h-4" />
            <span>Loading...</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
export type { ButtonProps };