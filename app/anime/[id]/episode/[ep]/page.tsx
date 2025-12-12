"use client";

import { use } from "react";
import { useAnimeInfo, useEpisodeWatchData } from "@/hooks/use-anime";
import { VideoPlayer } from "@/components/player/VideoPlayer";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";

export default function WatchPage({
  params,
}: {
  params: Promise<{ id: string; ep: string }>;
}) {
  const resolvedParams = use(params);
  const { id, ep } = resolvedParams;
  const router = useRouter();

  const { data: anime, isLoading: animeLoading } = useAnimeInfo(id);
  const episodeNumber = parseInt(ep, 10);

  // Find the episode
  const episode = anime?.episodes?.find((e) => e.number === episodeNumber);
  const episodeId = episode?.id || "";

  const { data: watchData, isLoading: watchLoading } = useEpisodeWatchData(
    episodeId || null
  );

  const currentEpisodeIndex = anime?.episodes?.findIndex(
    (e) => e.number === episodeNumber
  );
  const nextEpisode =
    currentEpisodeIndex !== undefined &&
    currentEpisodeIndex >= 0 &&
    anime?.episodes?.[currentEpisodeIndex + 1];
  const prevEpisode =
    currentEpisodeIndex !== undefined &&
    currentEpisodeIndex > 0 &&
    anime?.episodes?.[currentEpisodeIndex - 1];

  const handleNextEpisode = () => {
    if (nextEpisode) {
      router.push(`/anime/${id}/episode/${nextEpisode.number}`);
    }
  };

  const handlePrevEpisode = () => {
    if (prevEpisode) {
      router.push(`/anime/${id}/episode/${prevEpisode.number}`);
    }
  };

  if (animeLoading || watchLoading || !watchData) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }

  if (!episode || !watchData) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Episode not found</p>
      </div>
    );
  }

  return (
    <VideoPlayer
      watchData={watchData}
      animeId={id}
      episodeId={episodeId}
      episodeNumber={episodeNumber}
      episodeTitle={episode.title}
      episodes={anime.episodes}
      onNextEpisode={nextEpisode ? handleNextEpisode : undefined}
      onPrevEpisode={prevEpisode ? handlePrevEpisode : undefined}
    />
  );
}

