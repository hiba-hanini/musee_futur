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
    <div className="w-full max-w-md border border-[#E5E5E5] border-t-4 border-t-black bg-white p-8 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center border border-[#E5E5E5] bg-[#F6F6F6] text-[#007A7C]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <p className="font-louvre-label text-[10px] font-semibold tracking-[0.2em] text-[#007A7C] uppercase">
            Console Curatoriale
          </p>
          <h1 className="font-display text-2xl font-medium text-black">
            Accès Administrateur
          </h1>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-[#5A5A5A]">
        Connectez-vous avec votre compte conservateur configuré dans{" "}
        <span className="font-medium text-black">Supabase Auth</span> pour gérer
        les expositions, les œuvres et les archives documentaires.
      </p>

      {error && (
        <div className="mt-5 border border-[#9B2226]/35 bg-[#FBEAEA] px-4 py-3 text-xs text-[#9B2226]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="admin-email"
            className="font-louvre-label text-[11px] font-semibold tracking-wider text-[#333333] uppercase"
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
            className="font-louvre-label text-[11px] font-semibold tracking-wider text-[#333333] uppercase"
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

      <div className="mt-6 flex items-center justify-between border-t border-[#E5E5E5] pt-5 text-xs text-[#5A5A5A]">
        <Link
          href="/"
          className="font-louvre-label inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-black uppercase hover:text-[#007A7C]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour au musée
        </Link>
        <span className="inline-flex items-center gap-1 text-[#707070]">
          <Compass className="h-3.5 w-3.5 text-[#007A7C]" />
          Supabase Auth
        </span>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#F6F6F6] px-4 py-12">
      <div className="museum-grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative z-10 w-full max-w-md">
        <React.Suspense
          fallback={<div className="h-96 border border-[#E5E5E5] bg-white" />}
        >
          <AdminLoginForm />
        </React.Suspense>
      </div>
    </div>
  );
}
