import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 text-slate-950 font-semibold shadow-[0_0_24px_-4px_rgba(34,211,238,0.55)] hover:brightness-110",
  secondary:
    "bg-white/10 text-slate-100 border border-white/15 hover:bg-white/15 hover:border-cyan-400/40",
  outline:
    "bg-transparent text-cyan-200 border border-cyan-400/35 hover:bg-cyan-400/10 hover:border-cyan-300",
  ghost:
    "bg-transparent text-slate-300 hover:text-white hover:bg-white/[0.06]",
  danger:
    "bg-rose-500/15 text-rose-200 border border-rose-500/35 hover:bg-rose-500/25",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-sm rounded-xl gap-2.5",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
