"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimeCard } from "@/components/anime/AnimeCard";
import { MangaCard } from "@/components/manga/MangaCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { AnimeSearchResult, MangaSearchResult } from "@/lib/api/types";

interface SearchResultsProps {
  animeResults?: AnimeSearchResult[];
  mangaResults?: MangaSearchResult[];
  isLoading?: boolean;
  query?: string;
}

export function SearchResults({
  animeResults = [],
  mangaResults = [],
  isLoading = false,
  query,
}: SearchResultsProps) {
  const [activeTab, setActiveTab] = useState<"all" | "anime" | "manga">("all");

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="aspect-poster" />
          ))}
        </div>
      </div>
    );
  }

  const hasResults = animeResults.length > 0 || mangaResults.length > 0;

  if (!hasResults && query) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          No results found for &quot;{query}&quot;
        </p>
      </div>
    );
  }

  return (
    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
      <TabsList className="mb-6">
        <TabsTrigger value="all">All ({animeResults.length + mangaResults.length})</TabsTrigger>
        <TabsTrigger value="anime">Anime ({animeResults.length})</TabsTrigger>
        <TabsTrigger value="manga">Manga ({mangaResults.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="all" className="space-y-6">
        {animeResults.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4">Anime</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {animeResults.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>
          </div>
        )}
        {mangaResults.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4">Manga</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {mangaResults.map((manga) => (
                <MangaCard key={manga.id} manga={manga} />
              ))}
            </div>
          </div>
        )}
      </TabsContent>

      <TabsContent value="anime">
        {animeResults.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {animeResults.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            No anime results found
          </div>
        )}
      </TabsContent>

      <TabsContent value="manga">
        {mangaResults.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {mangaResults.map((manga) => (
              <MangaCard key={manga.id} manga={manga} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            No manga results found
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}

