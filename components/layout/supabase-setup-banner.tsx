import { AlertTriangle } from "lucide-react";

export function SupabaseSetupBanner() {
  return (
    <div className="mx-auto my-8 max-w-5xl border border-[#79380B]/25 bg-[#FEE39F]/55 p-6 text-[#441004]">
      <div className="flex items-start gap-4">
        <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#79380B]" />
        <div className="space-y-2 text-sm">
          <h2 className="font-display text-xl font-semibold text-[#441004]">
            Le musée est momentanément indisponible
          </h2>
          <p className="text-[#441004]/70">
            Les collections ne peuvent pas être chargées pour le moment.
            Réessayez un peu plus tard.
          </p>
        </div>
      </div>
    </div>
  );
}
