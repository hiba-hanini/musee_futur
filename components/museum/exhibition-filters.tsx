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
    <div className="glass-panel p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#79380B]/55" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une exposition par titre..."
            aria-label="Rechercher une exposition par titre"
            className="h-11 w-full border border-[#79380B]/20 bg-white/70 pr-10 pl-10 text-sm text-[#441004] placeholder:text-[#441004]/40 focus:border-[#79380B] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                updateUrl("", initialCategory);
              }}
              aria-label="Effacer la recherche"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#79380B]/55 hover:text-[#441004]"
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
              "border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer",
              initialCategory === "all"
                ? "border-[#79380B] bg-[#79380B] text-[#FBF5D2]"
                : "border-[#79380B]/20 text-[#441004]/70 hover:border-[#79380B]"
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
                "border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer",
                initialCategory === cat
                  ? "border-[#79380B] bg-[#79380B] text-[#FBF5D2]"
                  : "border-[#79380B]/20 text-[#441004]/70 hover:border-[#79380B]"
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
