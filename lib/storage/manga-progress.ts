// Type-safe localStorage utilities for manga reading progress

export interface MangaProgressItem {
  mangaId: string;
  chapterId: string;
  chapterNumber: number;
  pageNumber: number;
  totalPages: number;
  readAt: number; // Timestamp when last read
  title?: string;
  image?: string;
}

const STORAGE_KEY = "anivyx_manga_progress";

/**
 * Get all manga progress items
 */
export function getMangaProgress(): MangaProgressItem[] {
  if (typeof window === "undefined") return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as MangaProgressItem[];
  } catch (error) {
    console.error("Error reading manga progress:", error);
    return [];
  }
}

/**
 * Get progress for a specific manga
 */
export function getMangaProgressById(mangaId: string): MangaProgressItem[] {
  return getMangaProgress().filter((item) => item.mangaId === mangaId);
}

/**
 * Get the latest progress for a manga (for continue reading)
 */
export function getLatestMangaProgress(
  mangaId: string
): MangaProgressItem | null {
  const progress = getMangaProgressById(mangaId);
  if (progress.length === 0) return null;
  
  // Sort by chapter number (descending) and return the latest
  return progress.sort((a, b) => b.chapterNumber - a.chapterNumber)[0];
}

/**
 * Update or add manga progress
 */
export function updateMangaProgress(item: MangaProgressItem): void {
  if (typeof window === "undefined") return;
  
  try {
    const progress = getMangaProgress();
    const existingIndex = progress.findIndex(
      (p) => p.mangaId === item.mangaId && p.chapterId === item.chapterId
    );
    
    if (existingIndex >= 0) {
      // Update existing item
      progress[existingIndex] = {
        ...progress[existingIndex],
        ...item,
        readAt: Date.now(),
      };
    } else {
      // Add new item
      progress.push({
        ...item,
        readAt: Date.now(),
      });
    }
    
    // Keep only the last 100 items
    const sorted = progress.sort((a, b) => b.readAt - a.readAt);
    const limited = sorted.slice(0, 100);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(limited));
  } catch (error) {
    console.error("Error updating manga progress:", error);
  }
}

/**
 * Remove manga progress
 */
export function removeMangaProgress(
  mangaId: string,
  chapterId?: string
): void {
  if (typeof window === "undefined") return;
  
  try {
    const progress = getMangaProgress();
    const filtered = chapterId
      ? progress.filter(
          (p) => !(p.mangaId === mangaId && p.chapterId === chapterId)
        )
      : progress.filter((p) => p.mangaId !== mangaId);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error removing manga progress:", error);
  }
}

/**
 * Clear all manga progress
 */
export function clearMangaProgress(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Get continue reading items (sorted by most recently read)
 */
export function getContinueReading(): MangaProgressItem[] {
  const progress = getMangaProgress();
  
  // Group by manga and get the latest chapter for each
  const mangaMap = new Map<string, MangaProgressItem>();
  
  progress.forEach((item) => {
    const existing = mangaMap.get(item.mangaId);
    if (!existing || item.chapterNumber > existing.chapterNumber) {
      mangaMap.set(item.mangaId, item);
    }
  });
  
  // Sort by most recently read
  return Array.from(mangaMap.values()).sort((a, b) => b.readAt - a.readAt);
}

