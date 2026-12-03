"use client";

import * as React from "react";

export interface JournalEntry {
  id: string;
  type: "zone" | "artifact" | "document" | "era";
  title: string;
  subtitle: string;
  discoveredAt: string;
}

export interface DiscoveryJournalState {
  entries: JournalEntry[];
}

const STORAGE_KEY = "museum-2006-2046-journal-v1";
const JOURNAL_EVENT = "museum-journal-updated";

function readStorage(): DiscoveryJournalState {
  if (typeof window === "undefined") return { entries: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { entries: [] };
    const parsed = JSON.parse(raw) as DiscoveryJournalState;
    return Array.isArray(parsed?.entries) ? parsed : { entries: [] };
  } catch {
    return { entries: [] };
  }
}

export function useDiscoveryJournal() {
  const [state, setState] = React.useState<DiscoveryJournalState>(() =>
    readStorage()
  );

  React.useEffect(() => {
    const onSync = () => setState(readStorage());
    window.addEventListener(JOURNAL_EVENT, onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener(JOURNAL_EVENT, onSync);
      window.removeEventListener("storage", onSync);
    };
  }, []);

  const recordDiscovery = React.useCallback(
    (entry: Omit<JournalEntry, "discoveredAt">) => {
      if (typeof window === "undefined") return;
      const current = readStorage();
      if (current.entries.some((item) => item.id === entry.id && item.type === entry.type)) {
        return;
      }
      const next: DiscoveryJournalState = {
        entries: [
          { ...entry, discoveredAt: new Date().toISOString() },
          ...current.entries,
        ],
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setState(next);
      window.dispatchEvent(new Event(JOURNAL_EVENT));
    },
    []
  );

  const resetJournal = React.useCallback(() => {
    if (typeof window === "undefined") return;
    const empty: DiscoveryJournalState = { entries: [] };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
    setState(empty);
    window.dispatchEvent(new Event(JOURNAL_EVENT));
  }, []);

  const isDiscovered = React.useCallback(
    (type: JournalEntry["type"], id: string) =>
      state.entries.some((e) => e.type === type && e.id === id),
    [state.entries]
  );

  return {
    entries: state.entries,
    recordDiscovery,
    resetJournal,
    isDiscovered,
  };
}
