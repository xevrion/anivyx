"use client";

import { motion } from "motion/react";
import { HeroSection } from "@/components/home/HeroSection";
import { ContentRow } from "@/components/home/ContentRow";
import { useTrendingAnime, usePopularAnime } from "@/hooks/use-anime";
import { usePopularManga } from "@/hooks/use-manga";
import { getContinueWatching } from "@/lib/storage/watch-history";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import type { AnimeSearchResult } from "@/lib/api/types";

export default function HomePage() {
  const { data: trendingData, isLoading: trendingLoading } = useTrendingAnime();
  const { data: popularData, isLoading: popularLoading } = usePopularAnime();
  const { data: mangaData, isLoading: mangaLoading } = usePopularManga();
  const [continueWatching, setContinueWatching] = useState<AnimeSearchResult[]>([]);

  useEffect(() => {
    // Get continue watching from localStorage
    const continueItems = getContinueWatching();
    // Convert to AnimeSearchResult format (simplified - in real app, you'd fetch full data)
    setContinueWatching(
      continueItems.map((item) => ({
        id: item.animeId,
        title: item.title || "Unknown",
        image: item.image || "",
      }))
    );
  }, []);

  // Use first trending anime as hero
  const heroAnime = trendingData?.results?.[0];

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      {heroAnime && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <HeroSection
            anime={{
              id: heroAnime.id,
              title: heroAnime.title,
              image: heroAnime.image,
              description: "",
              type: "ANIME",
            }}
          />
        </motion.div>
      )}

      <div className="container mx-auto px-4 space-y-12">
        {/* Continue Watching */}
        {continueWatching.length > 0 && (
          <ContentRow title="Continue Watching" items={continueWatching} />
        )}

        {/* Trending Anime */}
        {trendingLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="aspect-poster" />
              ))}
            </div>
          </div>
        ) : (
          trendingData?.results && (
            <ContentRow title="Trending Now" items={trendingData.results} />
          )
        )}

        {/* Popular Anime */}
        {popularLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="aspect-poster" />
              ))}
            </div>
          </div>
        ) : (
          popularData?.results && (
            <ContentRow title="Popular Anime" items={popularData.results} />
          )
        )}

        {/* Popular Manga */}
        {mangaLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="aspect-poster" />
              ))}
            </div>
          </div>
        ) : (
          mangaData?.results && (
            <ContentRow
              title="Popular Manga"
              items={mangaData.results.map((m) => ({
                ...m,
                image: m.image || "",
              }))}
              type="manga"
            />
          )
        )}
      </div>
    </div>
  );
}
