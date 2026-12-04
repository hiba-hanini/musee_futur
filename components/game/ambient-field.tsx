"use client";

import * as React from "react";
import { motion } from "framer-motion";

const PARTICLES = [
  { id: 1, x: "12%", y: "18%", size: 3, dur: 9 },
  { id: 2, x: "24%", y: "72%", size: 2, dur: 11 },
  { id: 3, x: "38%", y: "28%", size: 2.5, dur: 8 },
  { id: 4, x: "52%", y: "14%", size: 2, dur: 12 },
  { id: 5, x: "66%", y: "64%", size: 3, dur: 10 },
  { id: 6, x: "78%", y: "22%", size: 2, dur: 9.5 },
  { id: 7, x: "88%", y: "76%", size: 2.5, dur: 11.5 },
  { id: 8, x: "16%", y: "48%", size: 2, dur: 13 },
  { id: 9, x: "83%", y: "44%", size: 2.5, dur: 10.5 },
  { id: 10, x: "47%", y: "82%", size: 2, dur: 12.5 },
];

export function AmbientField() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Perspective architectural horizon grid */}
      <div className="museum-grid-bg absolute inset-0 opacity-45" />

      {/* Atmospheric radial light pools */}
      <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-[#EFBB55]/18 blur-[120px]" />
      <div className="absolute -bottom-40 right-1/4 h-[520px] w-[520px] rounded-full bg-[#AD6D15]/10 blur-[120px]" />

      {/* Subtle architectural concentric ring */}
      <svg
        className="absolute top-1/2 left-1/2 h-[920px] w-[920px] -translate-x-1/2 -translate-y-1/2 opacity-[0.08]"
        viewBox="0 0 800 800"
        fill="none"
      >
        <circle cx="400" cy="400" r="360" stroke="#AD6D15" strokeWidth="1" strokeDasharray="6 10" />
        <circle cx="400" cy="400" r="270" stroke="#EFBB55" strokeWidth="1" />
        <line x1="400" y1="20" x2="400" y2="780" stroke="#79380B" strokeWidth="0.8" strokeDasharray="3 8" />
        <line x1="20" y1="400" x2="780" y2="400" stroke="#79380B" strokeWidth="0.8" strokeDasharray="3 8" />
      </svg>

      {/* Subtle floating light dust */}
      {PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
          animate={{ y: [-10, 12, -10], opacity: [0.25, 0.75, 0.25] }}
          transition={{ duration: p.dur, repeat: Infinity, ease: "easeInOut" }}
          className="absolute rounded-full bg-[#AD6D15]/50 shadow-[0_0_8px_rgba(173,109,21,0.35)]"
        />
      ))}
    </div>
  );
}
