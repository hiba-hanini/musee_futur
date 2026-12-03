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
      setDone(
        status === "rejected"
          ? "Refusée"
          : status === "modified"
            ? "Modifiée"
            : "Acceptée"
      );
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
          className="w-full resize-y border border-[#C6C6C6] bg-white p-3 text-xs leading-6 text-[#1A1A1A] outline-none focus:border-black"
        />
      )}
      <input
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Note de décision optionnelle"
        className="h-9 w-full border border-[#C6C6C6] bg-white px-3 text-xs text-[#1A1A1A] outline-none placeholder:text-[#707070] focus:border-black"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void decide("accepted")}
          disabled={pending}
          className="font-louvre-label inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#007A7C] px-4 py-2 text-[10px] font-semibold tracking-wider text-white uppercase hover:bg-[#005F61]"
        >
          <Check className="h-3 w-3" /> Accepter
        </button>
        <button
          type="button"
          onClick={() => void decide("rejected")}
          disabled={pending}
          className="font-louvre-label inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#9B2226]/35 bg-[#FBEAEA] px-4 py-2 text-[10px] font-semibold tracking-wider text-[#9B2226] uppercase hover:bg-[#9B2226] hover:text-white"
        >
          <X className="h-3 w-3" /> Refuser
        </button>
        {editing ? (
          <button
            type="button"
            onClick={() => void decide("modified")}
            disabled={pending}
            className="font-louvre-label inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black px-4 py-2 text-[10px] font-semibold tracking-wider text-white uppercase hover:bg-[#007A7C]"
          >
            <Pencil className="h-3 w-3" /> Valider la modification
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="font-louvre-label inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-black bg-white px-4 py-2 text-[10px] font-semibold tracking-wider text-black uppercase hover:bg-black hover:text-white"
          >
            <Pencil className="h-3 w-3" /> Modifier
          </button>
        )}
      </div>
      {done && <p className="text-[11px] font-medium text-[#007A7C]">{done}</p>}
    </div>
  );
}
