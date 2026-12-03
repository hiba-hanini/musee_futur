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
        className="font-louvre-label inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#007A7C] px-5 py-2.5 text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#005F61] disabled:opacity-50"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <BrainCircuit className="h-4 w-4" />
        )}
        Lancer l&apos;analyse profonde
      </button>
      {error && <p className="mt-2 text-xs text-[#9B2226]">{error}</p>}
    </div>
  );
}
