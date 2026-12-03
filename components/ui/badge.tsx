import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "cyan" | "violet" | "blue" | "emerald" | "amber" | "rose" | "slate";

const variantClasses: Record<BadgeVariant, string> = {
  cyan: "bg-[#EEF7F7] text-[#005F61] border-[#007A7C]/30",
  violet: "bg-[#FAF4E6] text-[#7A5610] border-[#C5A059]/45",
  blue: "bg-[#F6F6F6] text-[#1A1A1A] border-[#C6C6C6]",
  emerald: "bg-[#EEF7F7] text-[#005F61] border-[#007A7C]/40",
  amber: "bg-[#FAF4E6] text-[#7A5610] border-[#C5A059]/50",
  rose: "bg-[#FBEAEA] text-[#9B2226] border-[#9B2226]/35",
  slate: "bg-[#F6F6F6] text-[#5A5A5A] border-[#E5E5E5]",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "cyan",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "font-louvre-label inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
