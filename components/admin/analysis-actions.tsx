"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { BrainCircuit, Loader2 } from "lucide-react";
import { analyzeDocumentAction } from "@/app/admin/actions";

export function RunAnalysisButton({ documentId }: { documentId: string }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState("");

  async function run() {
    setPending(true);
    setError("");
    const result = await analyzeDocumentAction(documentId);
    setPending(false);
    if (!result.success) {
      setError(result.error ?? "Analyse impossible.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void run()}
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-50"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <BrainCircuit className="h-4 w-4" />}
        Lancer l&apos;analyse profonde
      </button>
      {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
    </div>
  );
}
