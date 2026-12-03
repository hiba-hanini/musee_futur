import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "cyan" | "violet" | "blue" | "emerald" | "amber" | "rose" | "slate";

const variantClasses: Record<BadgeVariant, string> = {
  cyan: "bg-cyan-400/10 text-cyan-200 border-cyan-400/30",
  violet: "bg-violet-400/10 text-violet-200 border-violet-400/30",
  blue: "bg-blue-400/10 text-blue-200 border-blue-400/30",
  emerald: "bg-emerald-400/10 text-emerald-200 border-emerald-400/30",
  amber: "bg-amber-400/10 text-amber-200 border-amber-400/30",
  rose: "bg-rose-400/10 text-rose-200 border-rose-400/30",
  slate: "bg-white/[0.06] text-slate-300 border-white/15",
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
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
