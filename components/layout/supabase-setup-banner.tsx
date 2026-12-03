import { AlertTriangle } from "lucide-react";

export function SupabaseSetupBanner() {
  return (
    <div className="mx-auto my-8 max-w-5xl rounded-2xl border border-amber-400/35 bg-amber-500/10 p-6 text-amber-100 backdrop-blur-md">
      <div className="flex items-start gap-4">
        <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-300" />
        <div className="space-y-2 text-sm">
          <h2 className="font-display text-base font-semibold text-white">
            Connexion Supabase non configurée
          </h2>
          <p className="text-amber-100/85">
            Aucune donnée fictive statique n&apos;est affichée en secours : ce
            site charge exclusivement les expositions, œuvres et documents depuis
            PostgreSQL via Supabase.
          </p>
          <p className="font-mono text-xs text-amber-200/90">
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
