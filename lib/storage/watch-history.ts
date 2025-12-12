// Type-safe localStorage utilities for watch history

export interface WatchHistoryItem {
  animeId: string;
  episodeId: string;
  episodeNumber: number;
  timestamp: number; // Current playback position in seconds
  duration: number; // Total episode duration in seconds
  watchedAt: number; // Timestamp when last watched
  title?: string;
  image?: string;
}

const STORAGE_KEY = "anivyx_watch_history";

/**
 * Get all watch history items
 */
export function getWatchHistory(): WatchHistoryItem[] {
  if (typeof window === "undefined") return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as WatchHistoryItem[];
  } catch (error) {
    console.error("Error reading watch history:", error);
    return [];
  }
}

/**
 * Get watch history for a specific anime
 */
export function getAnimeWatchHistory(animeId: string): WatchHistoryItem[] {
  return getWatchHistory().filter((item) => item.animeId === animeId);
}

/**
 * Get the latest watch history item for an anime (for continue watching)
 */
export function getLatestWatchHistory(animeId: string): WatchHistoryItem | null {
  const history = getAnimeWatchHistory(animeId);
  if (history.length === 0) return null;
  
  // Sort by episode number (descending) and return the latest
  return history.sort((a, b) => b.episodeNumber - a.episodeNumber)[0];
}

/**
 * Update or add watch history item
 */
export function updateWatchHistory(item: WatchHistoryItem): void {
  if (typeof window === "undefined") return;
  
  try {
    const history = getWatchHistory();
    const existingIndex = history.findIndex(
      (h) => h.animeId === item.animeId && h.episodeId === item.episodeId
    );
    
    if (existingIndex >= 0) {
      // Update existing item
      history[existingIndex] = {
        ...history[existingIndex],
        ...item,
        watchedAt: Date.now(),
      };
    } else {
      // Add new item
      history.push({
        ...item,
        watchedAt: Date.now(),
      });
    }
    
    // Keep only the last 100 items
    const sorted = history.sort((a, b) => b.watchedAt - a.watchedAt);
    const limited = sorted.slice(0, 100);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(limited));
  } catch (error) {
    console.error("Error updating watch history:", error);
  }
}

/**
 * Remove watch history item
 */
export function removeWatchHistory(animeId: string, episodeId?: string): void {
  if (typeof window === "undefined") return;
  
  try {
    const history = getWatchHistory();
    const filtered = episodeId
      ? history.filter(
          (h) => !(h.animeId === animeId && h.episodeId === episodeId)
        )
      : history.filter((h) => h.animeId !== animeId);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error removing watch history:", error);
  }
}

/**
 * Clear all watch history
 */
export function clearWatchHistory(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Get continue watching items (sorted by most recently watched)
 */
export function getContinueWatching(): WatchHistoryItem[] {
  const history = getWatchHistory();
  
  // Group by anime and get the latest episode for each
  const animeMap = new Map<string, WatchHistoryItem>();
  
  history.forEach((item) => {
    const existing = animeMap.get(item.animeId);
    if (!existing || item.episodeNumber > existing.episodeNumber) {
      animeMap.set(item.animeId, item);
    }
  });
  
  // Sort by most recently watched
  return Array.from(animeMap.values()).sort(
    (a, b) => b.watchedAt - a.watchedAt
  );
}

