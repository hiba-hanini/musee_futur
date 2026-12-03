"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FontSizeControl } from "@/components/layout/font-size-control";

const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/guided", label: "Visite guidée" },
  { href: "/explore", label: "Exploration libre" },
  { href: "/timeline", label: "Chronologie" },
  { href: "/assistant", label: "Assistant IA" },
  { href: "/about", label: "À propos" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [fontSize, setFontSize] = React.useState<90 | 100 | 120>(100);

  React.useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}%`;
  }, [fontSize]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#02050f]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-400/10 text-cyan-300 transition-transform duration-300 group-hover:scale-105">
            <Compass className="h-4 w-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xs font-bold tracking-[0.22em] text-white uppercase sm:text-sm">
              MUSÉE
            </span>
            <span className="font-mono text-[11px] text-cyan-300/80">
              2006–2046
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium tracking-wide transition-colors",
                  isActive
                    ? "bg-white/10 text-cyan-200 border border-cyan-400/30"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <FontSizeControl size={fontSize} onChange={setFontSize} />
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-violet-400/40 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-violet-300" />
            Administration
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Ouvrir le menu de navigation"
          aria-expanded={mobileOpen}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className="border-t border-white/10 bg-[#030712]/95 px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs text-slate-300">Taille du texte</span>
              <FontSizeControl size={fontSize} onChange={setFontSize} />
            </div>
            {navLinks.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-sm font-medium",
                    isActive
                      ? "bg-cyan-400/15 text-cyan-200 border border-cyan-400/30"
                      : "text-slate-300 hover:bg-white/5"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-violet-400/30 bg-violet-500/10 px-4 py-2.5 text-xs font-medium text-violet-200"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Espace Administrateur
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
