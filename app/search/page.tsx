"use client";

import { useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/search/SearchBar";
import { SearchResults } from "@/components/search/SearchResults";
import { useSearchAnime } from "@/hooks/use-anime";
import { useSearchManga } from "@/hooks/use-manga";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  const { data: animeResults, isLoading: animeLoading } = useSearchAnime(
    query || null
  );
  const { data: mangaResults, isLoading: mangaLoading } = useSearchManga(
    query || null
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <SearchBar />
      </div>

      {query && (
        <SearchResults
          animeResults={animeResults?.results}
          mangaResults={mangaResults?.results}
          isLoading={animeLoading || mangaLoading}
          query={query}
        />
      )}

      {!query && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            Enter a search query to find anime or manga
          </p>
        </div>
      )}
    </div>
  );
}

