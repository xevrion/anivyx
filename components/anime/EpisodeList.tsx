"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Card, CardContent } from "@/components/ui/card";
import type { AnimeEpisode, AnimeInfo } from "@/lib/api/types";
import { getLatestWatchHistory } from "@/lib/storage/watch-history";

interface EpisodeListProps {
  anime: AnimeInfo;
  animeId: string;
}

export function EpisodeList({ anime, animeId }: EpisodeListProps) {
  const episodes = anime.episodes || [];
  const latestWatch = getLatestWatchHistory(animeId);

  if (episodes.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No episodes available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold mb-6">Episodes</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {episodes.map((episode) => {
          const isWatched = latestWatch && episode.number <= latestWatch.episodeNumber;
          const isCurrent = latestWatch && episode.number === latestWatch.episodeNumber;

          return (
            <Link
              key={episode.id}
              href={`/anime/${animeId}/episode/${episode.number}`}
            >
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  className={`overflow-hidden cursor-pointer transition-all ${
                    isCurrent
                      ? "ring-2 ring-foreground"
                      : isWatched
                      ? "opacity-70"
                      : ""
                  }`}
                >
                  <div className="relative aspect-video">
                    {anime.image && (
                      <Image
                        src={anime.image}
                        alt={`Episode ${episode.number}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                    <div className="absolute top-2 left-2">
                      <span className="px-2 py-1 text-xs font-bold bg-background/80 rounded">
                        Ep {episode.number}
                      </span>
                    </div>
                    {isWatched && (
                      <div className="absolute top-2 right-2">
                        <span className="px-2 py-1 text-xs font-bold bg-foreground text-background rounded">
                          ✓
                        </span>
                      </div>
                    )}
                  </div>
                  {episode.title && (
                    <CardContent className="p-3">
                      <p className="text-sm line-clamp-2">{episode.title}</p>
                    </CardContent>
                  )}
                </Card>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

