"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BoutonEnquete } from "@/components/enquete/EnqueteContext";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/exhibitions", label: "Expositions" },
  { href: "/timeline", label: "Chronologie" },
  { href: "/assistant", label: "Assistant IA" },
  { href: "/info-intox", label: "Info ou Intox ?" },
  { href: "/about", label: "À propos" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#79380B]/15 bg-[#FBF5D2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Accueil du Musée du Futur" className="relative block h-12 w-[190px] sm:w-[220px]">
          <Image
            src="/Futur-Museum.svg"
            alt=""
            fill
            sizes="220px"
            className="object-contain"
            priority
          />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-7 lg:flex">
          {navLinks.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative py-7 text-[12px] font-semibold tracking-[0.12em] uppercase transition-colors",
                  isActive
                    ? "text-[#79380B] after:absolute after:right-0 after:bottom-5 after:left-0 after:h-px after:bg-[#AD6D15]"
                    : "text-[#441004]/75 hover:text-[#79380B]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <BoutonEnquete />
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={
            mobileOpen
              ? "Fermer le menu de navigation"
              : "Ouvrir le menu de navigation"
          }
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center border border-[#79380B]/25 text-[#441004] lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#79380B]/15 bg-[#FBF5D2] px-5 py-5 lg:hidden">
          <div className="flex flex-col gap-1.5">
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
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "border-l-2 px-3 py-3 text-sm font-semibold",
                    isActive
                      ? "border-[#AD6D15] bg-[#FEE39F]/45 text-[#79380B]"
                      : "border-transparent text-[#441004]/75"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2">
              <BoutonEnquete className="w-full inline-flex items-center justify-center gap-2 border border-[#79380B] px-3.5 py-2.5 font-sans text-xs font-bold tracking-[0.12em] text-[#79380B] uppercase hover:bg-[#79380B] hover:text-[#FBF5D2]" />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
