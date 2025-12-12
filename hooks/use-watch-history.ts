import { useState, useEffect, useCallback } from "react";
import {
  getWatchHistory,
  getAnimeWatchHistory,
  getLatestWatchHistory,
  updateWatchHistory,
  removeWatchHistory,
  getContinueWatching,
  type WatchHistoryItem,
} from "@/lib/storage/watch-history";

/**
 * Hook to manage watch history
 */
export function useWatchHistory() {
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);

  useEffect(() => {
    setHistory(getWatchHistory());
  }, []);

  const update = useCallback((item: WatchHistoryItem) => {
    updateWatchHistory(item);
    setHistory(getWatchHistory());
  }, []);

  const remove = useCallback((animeId: string, episodeId?: string) => {
    removeWatchHistory(animeId, episodeId);
    setHistory(getWatchHistory());
  }, []);

  return {
    history,
    update,
    remove,
    getAnimeHistory: (animeId: string) => getAnimeWatchHistory(animeId),
    getLatest: (animeId: string) => getLatestWatchHistory(animeId),
    getContinueWatching: () => getContinueWatching(),
  };
}

