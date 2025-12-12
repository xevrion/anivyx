// Type-safe localStorage utilities for watchlist

export interface WatchlistItem {
  id: string;
  title: string;
  image: string;
  type: "anime" | "manga";
  addedAt: number;
  status?: "watching" | "planning" | "completed" | "dropped";
  progress?: number; // Episode/chapter number
}

const STORAGE_KEY = "anivyx_watchlist";

/**
 * Get all watchlist items
 */
export function getWatchlist(): WatchlistItem[] {
  if (typeof window === "undefined") return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as WatchlistItem[];
  } catch (error) {
    console.error("Error reading watchlist:", error);
    return [];
  }
}

/**
 * Check if an item is in watchlist
 */
export function isInWatchlist(id: string): boolean {
  return getWatchlist().some((item) => item.id === id);
}

/**
 * Add item to watchlist
 */
export function addToWatchlist(item: Omit<WatchlistItem, "addedAt">): void {
  if (typeof window === "undefined") return;
  
  try {
    const watchlist = getWatchlist();
    
    // Check if already exists
    if (watchlist.some((w) => w.id === item.id)) {
      return;
    }
    
    watchlist.push({
      ...item,
      addedAt: Date.now(),
    });
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));
  } catch (error) {
    console.error("Error adding to watchlist:", error);
  }
}

/**
 * Remove item from watchlist
 */
export function removeFromWatchlist(id: string): void {
  if (typeof window === "undefined") return;
  
  try {
    const watchlist = getWatchlist().filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));
  } catch (error) {
    console.error("Error removing from watchlist:", error);
  }
}

/**
 * Update watchlist item
 */
export function updateWatchlistItem(
  id: string,
  updates: Partial<WatchlistItem>
): void {
  if (typeof window === "undefined") return;
  
  try {
    const watchlist = getWatchlist();
    const index = watchlist.findIndex((item) => item.id === id);
    
    if (index >= 0) {
      watchlist[index] = { ...watchlist[index], ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));
    }
  } catch (error) {
    console.error("Error updating watchlist:", error);
  }
}

/**
 * Clear all watchlist
 */
export function clearWatchlist(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Get watchlist by type
 */
export function getWatchlistByType(
  type: "anime" | "manga"
): WatchlistItem[] {
  return getWatchlist().filter((item) => item.type === type);
}

