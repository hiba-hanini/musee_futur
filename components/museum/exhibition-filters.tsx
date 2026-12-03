"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExhibitionFiltersProps {
  categories: string[];
  initialQuery?: string;
  initialCategory?: string;
}

export function ExhibitionFilters({
  categories,
  initialQuery = "",
  initialCategory = "all",
}: ExhibitionFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = React.useState(initialQuery);
  const [isPending, startTransition] = React.useTransition();

  const updateUrl = React.useCallback(
    (nextQuery: string, nextCategory: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextQuery.trim()) {
        params.set("q", nextQuery.trim());
      } else {
        params.delete("q");
      }

      if (nextCategory && nextCategory !== "all") {
        params.set("category", nextCategory);
      } else {
        params.delete("category");
      }

      const qs = params.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [pathname, router, searchParams]
  );

  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (query !== initialQuery) {
        updateUrl(query, initialCategory);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, initialQuery, initialCategory, updateUrl]);

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une exposition par titre..."
            aria-label="Rechercher une exposition par titre"
            className="h-11 w-full rounded-xl border border-white/12 bg-slate-950/75 pr-10 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                updateUrl("", initialCategory);
              }}
              aria-label="Effacer la recherche"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateUrl(query, "all")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
              initialCategory === "all"
                ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200 shadow-[0_0_20px_-6px_rgba(34,211,238,0.6)]"
                : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white"
            )}
          >
            Toutes
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => updateUrl(query, cat)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                initialCategory === cat
                  ? "border-violet-400/50 bg-violet-400/15 text-violet-200 shadow-[0_0_20px_-6px_rgba(168,85,247,0.6)]"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white"
              )}
            >
              {cat}
            </button>
          ))}
          {isPending && (
            <span className="ml-1 font-mono text-[11px] text-cyan-300">
              Filtrage...
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
