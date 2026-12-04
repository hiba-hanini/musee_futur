"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/guided", label: "Guided Journey" },
  { href: "/explore", label: "Free Exploration" },
  { href: "/timeline", label: "Timeline" },
  { href: "/assistant", label: "Assistant IA" },
  { href: "/info-intox", label: "Info ou Intox ?" },
  { href: "/about", label: "About the Museum" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#222222] bg-black text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center border border-[#333333] bg-[#1A1A1A] text-[#FFDB7D] transition-colors group-hover:border-[#007A7C]">
            <Compass className="h-4 w-4" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-lg font-medium tracking-[0.14em] text-white uppercase sm:text-xl">
              MUSEUM
            </span>
            <span className="font-louvre-label text-[10px] font-medium tracking-[0.18em] text-[#FFDB7D] uppercase">
              2006–2046
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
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
                  "font-louvre-label relative py-5 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors",
                  isActive
                    ? "text-white after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[#007A7C]"
                    : "text-[#C6C6C6] hover:text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/admin"
            className="font-louvre-label inline-flex items-center gap-1.5 rounded-full bg-[#007A7C] px-4 py-2 text-[11px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#005F61]"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Ouvrir le menu de navigation"
          className="inline-flex h-9 w-9 items-center justify-center border border-[#333333] bg-[#1A1A1A] text-white lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#222222] bg-black px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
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
                    "font-louvre-label border-l-2 px-3.5 py-2.5 text-xs font-medium tracking-[0.12em] uppercase transition-colors",
                    isActive
                      ? "border-[#007A7C] bg-[#1A1A1A] text-white"
                      : "border-transparent text-[#C6C6C6] hover:bg-[#1A1A1A] hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="font-louvre-label mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#007A7C] px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#005F61]"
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
