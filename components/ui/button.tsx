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
    "font-louvre-label bg-black text-white uppercase tracking-[0.12em] hover:bg-[#007A7C]",
  secondary:
    "font-louvre-label bg-[#007A7C] text-white uppercase tracking-[0.12em] hover:bg-[#005F61]",
  outline:
    "font-louvre-label bg-white text-black border border-black uppercase tracking-[0.12em] hover:bg-black hover:text-white",
  ghost:
    "bg-transparent text-[#333333] hover:text-black hover:bg-[#F6F6F6]",
  danger:
    "bg-[#FBEAEA] text-[#9B2226] border border-[#9B2226]/30 hover:bg-[#9B2226] hover:text-white",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-4 text-[11px] rounded-full gap-1.5",
  md: "h-10 px-5 text-xs rounded-full gap-2",
  lg: "h-12 px-7 text-xs rounded-full gap-2.5",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007A7C]",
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
