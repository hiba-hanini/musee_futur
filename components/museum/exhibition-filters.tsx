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
    <div className="rounded-none border border-[#E5E5E5] bg-[#F6F6F6] p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5A5A5A]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une exposition par titre..."
            aria-label="Rechercher une exposition par titre"
            className="h-11 w-full rounded-none border border-[#C6C6C6] bg-white pr-10 pl-10 text-sm text-[#1A1A1A] placeholder:text-[#707070] focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                updateUrl("", initialCategory);
              }}
              aria-label="Effacer la recherche"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#5A5A5A] hover:text-black"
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
              "font-louvre-label cursor-pointer rounded-full border px-4 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition-colors",
              initialCategory === "all"
                ? "border-black bg-black text-white"
                : "border-[#C6C6C6] bg-white text-[#333333] hover:border-black hover:text-black"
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
                "font-louvre-label cursor-pointer rounded-full border px-4 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition-colors",
                initialCategory === cat
                  ? "border-[#007A7C] bg-[#007A7C] text-white"
                  : "border-[#C6C6C6] bg-white text-[#333333] hover:border-black hover:text-black"
              )}
            >
              {cat}
            </button>
          ))}
          {isPending && (
            <span className="font-louvre-label ml-1 text-[10px] font-semibold tracking-wider text-[#007A7C] uppercase">
              Filtrage...
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
