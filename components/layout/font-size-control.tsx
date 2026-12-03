"use client";

import * as React from "react";

const sizes = [90, 100, 120] as const;
export type FontSize = (typeof sizes)[number];

interface FontSizeControlProps {
  size: FontSize;
  onChange: (size: FontSize) => void;
}

export function FontSizeControl({ size, onChange }: FontSizeControlProps) {
  return (
    <div
      role="group"
      aria-label="Taille du texte"
      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1"
    >
      {sizes.map((fontSize) => (
        <button
          key={fontSize}
          type="button"
          onClick={() => onChange(fontSize)}
          aria-label={`Taille du texte ${fontSize === 90 ? "réduite" : fontSize === 120 ? "agrandie" : "normale"}`}
          aria-pressed={size === fontSize}
          className="min-h-8 min-w-8 rounded-full px-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 aria-pressed:bg-cyan-400/20 aria-pressed:text-cyan-100"
        >
          {fontSize === 90 ? "A−" : fontSize === 120 ? "A+" : "A"}
        </button>
      ))}
    </div>
  );
}
