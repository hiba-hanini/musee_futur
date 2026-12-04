"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Compass, Lock, ShieldCheck } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/admin";
  const authErrorParam = searchParams.get("error");

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    authErrorParam === "unauthorized"
      ? "Ce compte n'est pas autorisé à accéder à l'espace administrateur."
      : null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createBrowserSupabaseClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError("Identifiants invalides ou compte introuvable dans Supabase Auth.");
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de contacter Supabase Auth."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-panel w-full max-w-md p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center border border-[#79380B]/30 bg-[#FEE39F]/60 text-[#79380B]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-bold tracking-widest text-[#AD6D15] uppercase">
            Console Curatoriale
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#441004]">
            Accès Administrateur
          </h1>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-[#441004]/65">
        Connectez-vous avec votre compte autorisé pour gérer les expositions,
        les œuvres et les archives documentaires.
      </p>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="admin-email"
            className="text-xs font-semibold text-[#441004]"
          >
            Adresse email
          </label>
          <Input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="conservateur@museedufutur.fr"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="admin-password"
            className="text-xs font-medium text-slate-300"
          >
            Mot de passe
          </label>
          <Input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
          />
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className="mt-2 w-full"
        >
          <Lock className="h-4 w-4" />
          {loading ? "Connexion en cours..." : "Se connecter à /admin"}
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between border-t border-[#79380B]/15 pt-5 text-xs text-[#441004]/60">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[#79380B] hover:text-[#441004]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour au musée
        </Link>
        <span className="inline-flex items-center gap-1 text-[#79380B]/60">
          <Compass className="h-3.5 w-3.5" />
          Supabase Auth
        </span>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#FBF5D2] px-4 py-12">
      <div className="museum-grid-bg pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative z-10 w-full max-w-md">
        <React.Suspense fallback={<div className="glass-panel h-96 rounded-3xl" />}>
          <AdminLoginForm />
        </React.Suspense>
      </div>
    </div>
  );
}
