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
    <div className="glass-panel w-full max-w-md rounded-3xl p-8 shadow-[0_30px_80px_-20px_rgba(34,211,238,0.25)]">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-400/40 bg-violet-500/15 text-violet-200">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <p className="font-mono text-[11px] tracking-widest text-cyan-300 uppercase">
            Console Curatoriale
          </p>
          <h1 className="font-display text-2xl font-bold text-white">
            Accès Administrateur
          </h1>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-400">
        Connectez-vous avec votre compte conservateur configuré dans{" "}
        <span className="text-slate-200">Supabase Auth</span> pour gérer les
        expositions, les œuvres et les archives documentaires.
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
            className="text-xs font-medium text-slate-300"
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

      <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-cyan-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour au musée
        </Link>
        <span className="inline-flex items-center gap-1 text-slate-500">
          <Compass className="h-3.5 w-3.5" />
          Supabase Auth
        </span>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div className="museum-grid-bg pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/15 blur-3xl" />
      <div className="relative z-10 w-full max-w-md">
        <React.Suspense fallback={<div className="glass-panel h-96 rounded-3xl" />}>
          <AdminLoginForm />
        </React.Suspense>
      </div>
    </div>
  );
}
