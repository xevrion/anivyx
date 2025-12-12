"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSearchAnime } from "@/hooks/use-anime";
import { useSearchManga } from "@/hooks/use-manga";
import { motion, AnimatePresence } from "motion/react";

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Debounce query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: animeResults } = useSearchAnime(
    debouncedQuery.length >= 2 ? debouncedQuery : null
  );
  const { data: mangaResults } = useSearchManga(
    debouncedQuery.length >= 2 ? debouncedQuery : null
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleSelect = (id: string, type: "anime" | "manga") => {
    router.push(`/${type}/${id}`);
    setShowSuggestions(false);
    setQuery("");
  };

  const suggestions = [
    ...(animeResults?.results.slice(0, 3).map((r) => ({
      ...r,
      type: "anime" as const,
    })) || []),
    ...(mangaResults?.results.slice(0, 2).map((r) => ({
      ...r,
      type: "manga" as const,
    })) || []),
  ];

  return (
    <div className="relative w-full max-w-2xl">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search anime or manga..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          className="pl-10 pr-10"
        />
        {query && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
            onClick={() => {
              setQuery("");
              setShowSuggestions(false);
            }}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </form>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && query.length >= 2 && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-lg shadow-elevated max-h-96 overflow-y-auto z-50"
          >
            {suggestions.map((item) => (
              <button
                key={`${item.type}-${item.id}`}
                onClick={() => handleSelect(item.id, item.type)}
                className="w-full p-4 flex items-center gap-4 hover:bg-muted transition-colors text-left"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-16 h-24 object-cover rounded"
                  />
                )}
                <div className="flex-1">
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground capitalize">
                    {item.type}
                  </p>
                </div>
              </button>
            ))}
            <div className="p-2 border-t border-border">
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => {
                  router.push(`/search?q=${encodeURIComponent(query)}`);
                  setShowSuggestions(false);
                }}
              >
                View all results
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

