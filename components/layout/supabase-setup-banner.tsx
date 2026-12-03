import { AlertTriangle } from "lucide-react";

export function SupabaseSetupBanner() {
  return (
    <div className="mx-auto my-8 max-w-5xl rounded-none border border-[#C5A059] bg-[#FAF4E6] p-6 text-[#1A1A1A]">
      <div className="flex items-start gap-4">
        <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#7A5610]" />
        <div className="space-y-2 text-sm">
          <h2 className="font-display text-xl font-semibold text-black">
            Connexion Supabase non configurée
          </h2>
          <p className="text-[#333333]">
            Aucune donnée fictive statique n&apos;est affichée en secours : ce
            site charge exclusivement les expositions, œuvres et documents depuis
            PostgreSQL via Supabase.
          </p>
          <p className="font-mono text-xs text-[#5A5A5A]">
            Copiez <code className="border border-[#E5E5E5] bg-white px-1 text-black">.env.example</code> vers{" "}
            <code className="border border-[#E5E5E5] bg-white px-1 text-black">.env.local</code>,
            renseignez <code className="border border-[#E5E5E5] bg-white px-1 text-black">NEXT_PUBLIC_SUPABASE_URL</code> et{" "}
            <code className="border border-[#E5E5E5] bg-white px-1 text-black">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, puis exécutez les
            migrations <code className="border border-[#E5E5E5] bg-white px-1 text-black">supabase/migrations/*.sql</code> et{" "}
            <code className="border border-[#E5E5E5] bg-white px-1 text-black">supabase/seed.sql</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
