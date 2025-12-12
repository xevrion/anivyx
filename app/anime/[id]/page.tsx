"use client";

import { use } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Play, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EpisodeList } from "@/components/anime/EpisodeList";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnimeInfo } from "@/hooks/use-anime";
import { isInWatchlist, addToWatchlist, removeFromWatchlist } from "@/lib/storage/watchlist";
import { useState, useEffect } from "react";

export default function AnimeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: anime, isLoading, error } = useAnimeInfo(id);
  const [inWatchlist, setInWatchlist] = useState(false);

  useEffect(() => {
    if (id) {
      setInWatchlist(isInWatchlist(id));
    }
  }, [id]);

  const handleWatchlistToggle = () => {
    if (!anime) return;
    if (inWatchlist) {
      removeFromWatchlist(id);
    } else {
      addToWatchlist({
        id,
        title: anime.title,
        image: anime.image,
        type: "anime",
      });
    }
    setInWatchlist(!inWatchlist);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          <Skeleton className="w-full md:w-1/3 aspect-poster" />
          <div className="flex-1 space-y-4">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !anime) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-muted-foreground">Anime not found</p>
      </div>
    );
  }

  const genres = Array.isArray(anime.genres)
    ? anime.genres
    : typeof anime.genres === "string"
    ? anime.genres.split(",").map((g) => g.trim())
    : [];

  const firstEpisode = anime.episodes?.[0];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative h-[60vh] min-h-[400px] overflow-hidden">
        {anime.image && (
          <Image
            src={anime.image}
            alt={anime.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="container mx-auto px-4 -mt-32 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row gap-8 pb-12"
        >
          {/* Poster */}
          <div className="w-full md:w-1/3 shrink-0">
            <div className="relative aspect-poster rounded-lg overflow-hidden shadow-elevated">
              {anime.image && (
                <Image
                  src={anime.image}
                  alt={anime.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 space-y-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{anime.title}</h1>
              {genres.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {genres.map((genre) => (
                    <span
                      key={genre}
                      className="px-3 py-1 text-sm bg-secondary rounded-full"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {anime.description && (
              <div>
                <h2 className="text-xl font-bold mb-2">Description</h2>
                <p className="text-muted-foreground leading-relaxed">
                  {anime.description}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              {firstEpisode && (
                <Link href={`/anime/${id}/episode/${firstEpisode.number}`}>
                  <Button size="lg">
                    <Play className="h-5 w-5 mr-2" />
                    Watch Now
                  </Button>
                </Link>
              )}
              <Button
                variant="outline"
                size="lg"
                onClick={handleWatchlistToggle}
              >
                <Plus className="h-5 w-5 mr-2" />
                {inWatchlist ? "Remove from List" : "Add to List"}
              </Button>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-border">
              {anime.type && (
                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-medium">{anime.type}</p>
                </div>
              )}
              {anime.status && (
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-medium">{anime.status}</p>
                </div>
              )}
              {anime.totalEpisodes && (
                <div>
                  <p className="text-sm text-muted-foreground">Episodes</p>
                  <p className="font-medium">{anime.totalEpisodes}</p>
                </div>
              )}
              {anime.rating && (
                <div>
                  <p className="text-sm text-muted-foreground">Rating</p>
                  <p className="font-medium">{anime.rating}</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Episodes */}
        {anime.episodes && anime.episodes.length > 0 && (
          <div className="mt-12">
            <EpisodeList anime={anime} animeId={id} />
          </div>
        )}
      </div>
    </div>
  );
}

