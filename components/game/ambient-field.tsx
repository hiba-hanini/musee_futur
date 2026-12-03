"use client";

import * as React from "react";

export function AmbientField() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="museum-grid-bg absolute inset-0 opacity-60" />
    </div>
  );
}
