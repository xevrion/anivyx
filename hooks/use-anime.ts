import useSWR from "swr";
import {
  searchAnime,
  getAnimeInfo,
  getEpisodeWatchData,
  getTrendingAnime,
  getPopularAnime,
} from "@/lib/api/consumet";
import type {
  AnimeSearchResponse,
  AnimeInfo,
  EpisodeWatchData,
} from "@/lib/api/types";

/**
 * Search anime
 */
export function useSearchAnime(query: string | null) {
  return useSWR<AnimeSearchResponse>(
    query ? ["anime-search", query] : null,
    ([, q]) => searchAnime(q),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1 minute
    }
  );
}

/**
 * Get anime info by ID
 */
export function useAnimeInfo(id: string | null) {
  return useSWR<AnimeInfo>(
    id ? ["anime-info", id] : null,
    ([, animeId]) => getAnimeInfo(animeId),
    {
      revalidateOnFocus: false,
      dedupingInterval: 300000, // 5 minutes
    }
  );
}

/**
 * Get episode watch data
 */
export function useEpisodeWatchData(
  episodeId: string | null,
  server?: string
) {
  return useSWR<EpisodeWatchData>(
    episodeId ? ["episode-watch", episodeId, server] : null,
    ([, epId, srv]) => getEpisodeWatchData(epId, srv),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1 minute
    }
  );
}

/**
 * Get trending anime
 */
export function useTrendingAnime(page: number = 1) {
  return useSWR<AnimeSearchResponse>(
    ["trending-anime", page],
    ([, p]) => getTrendingAnime(p),
    {
      revalidateOnFocus: false,
      dedupingInterval: 300000, // 5 minutes
    }
  );
}

/**
 * Get popular anime
 */
export function usePopularAnime(page: number = 1) {
  return useSWR<AnimeSearchResponse>(
    ["popular-anime", page],
    ([, p]) => getPopularAnime(p),
    {
      revalidateOnFocus: false,
      dedupingInterval: 300000, // 5 minutes
    }
  );
}

