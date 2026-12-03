"use client";

import * as React from "react";
import { Check, Pencil, X } from "lucide-react";
import { decideSuggestionAction } from "@/app/admin/actions";

export function ReviewActions({
  suggestionId,
  originalText,
  proposedText,
}: {
  suggestionId: string;
  originalText: string;
  proposedText: string;
}) {
  const [editing, setEditing] = React.useState(false);
  const [text, setText] = React.useState(proposedText || originalText);
  const [note, setNote] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [done, setDone] = React.useState("");

  async function decide(status: "accepted" | "rejected" | "modified") {
    setPending(true);
    setDone("");
    const result = await decideSuggestionAction(
      suggestionId,
      status,
      note,
      status === "modified" ? text : undefined
    );
    setPending(false);
    if (result.success) {
      setDone(status === "rejected" ? "Refusée" : status === "modified" ? "Modifiée" : "Acceptée");
    } else {
      setDone(result.error ?? "Décision impossible.");
    }
  }

  return (
    <div className="mt-4 space-y-3">
      {editing && (
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={5}
          className="w-full resize-y rounded-xl border border-cyan-400/25 bg-slate-950/80 p-3 text-xs leading-6 text-slate-200 outline-none"
        />
      )}
      <input
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Note de décision optionnelle"
        className="h-9 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 text-xs text-slate-200 outline-none"
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void decide("accepted")} disabled={pending} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-2 text-[10px] font-bold text-slate-950">
          <Check className="h-3 w-3" /> Accepter
        </button>
        <button type="button" onClick={() => void decide("rejected")} disabled={pending} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 px-3 py-2 text-[10px] text-rose-200">
          <X className="h-3 w-3" /> Refuser
        </button>
        {editing ? (
          <button type="button" onClick={() => void decide("modified")} disabled={pending} className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-300 px-3 py-2 text-[10px] font-bold text-slate-950">
            <Pencil className="h-3 w-3" /> Valider la modification
          </button>
        ) : (
          <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 px-3 py-2 text-[10px] text-cyan-200">
            <Pencil className="h-3 w-3" /> Modifier
          </button>
        )}
      </div>
      {done && <p className="text-[10px] text-slate-400">{done}</p>}
    </div>
  );
}
