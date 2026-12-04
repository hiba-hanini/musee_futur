import { AlertTriangle } from "lucide-react";

export function SupabaseSetupBanner() {
  return (
    <div className="mx-auto my-8 max-w-5xl border border-[#79380B]/25 bg-[#FEE39F]/55 p-6 text-[#441004]">
      <div className="flex items-start gap-4">
        <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#79380B]" />
        <div className="space-y-2 text-sm">
          <h2 className="font-display text-xl font-semibold text-[#441004]">
            Connexion Supabase non configurée
          </h2>
          <p className="text-[#441004]/70">
            Aucune donnée fictive statique n&apos;est affichée en secours : ce
            site charge exclusivement les expositions, œuvres et documents depuis
            PostgreSQL via Supabase.
          </p>
          <p className="text-xs text-[#441004]/65">
            Copiez <code>.env.example</code> vers <code>.env.local</code>,
            renseignez <code>NEXT_PUBLIC_SUPABASE_URL</code> et{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, puis exécutez les
            migrations <code>supabase/migrations/*.sql</code> et{" "}
            <code>supabase/seed.sql</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
