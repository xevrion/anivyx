// Supabase database utilities for v1.5
// This file will handle syncing localStorage data to Supabase

import { supabase } from "./client";
import type {
  WatchHistoryItem,
} from "@/lib/storage/watch-history";
import type { WatchlistItem } from "@/lib/storage/watchlist";
import type { MangaProgressItem } from "@/lib/storage/manga-progress";

/**
 * Database schema (for reference):
 * 
 * users (Supabase auth table)
 * 
 * watch_history:
 *   - id (uuid, primary key)
 *   - user_id (uuid, foreign key to users)
 *   - anime_id (text)
 *   - episode_id (text)
 *   - episode_number (integer)
 *   - timestamp (numeric)
 *   - duration (numeric)
 *   - watched_at (timestamp)
 *   - title (text, nullable)
 *   - image (text, nullable)
 * 
 * watchlist:
 *   - id (uuid, primary key)
 *   - user_id (uuid, foreign key to users)
 *   - item_id (text)
 *   - title (text)
 *   - image (text)
 *   - type (text: 'anime' | 'manga')
 *   - status (text, nullable)
 *   - progress (integer, nullable)
 *   - added_at (timestamp)
 * 
 * manga_progress:
 *   - id (uuid, primary key)
 *   - user_id (uuid, foreign key to users)
 *   - manga_id (text)
 *   - chapter_id (text)
 *   - chapter_number (integer)
 *   - page_number (integer)
 *   - total_pages (integer)
 *   - read_at (timestamp)
 *   - title (text, nullable)
 *   - image (text, nullable)
 */

/**
 * Sync watch history from localStorage to Supabase
 */
export async function syncWatchHistory(
  userId: string,
  localHistory: WatchHistoryItem[]
) {
  const { data, error } = await supabase
    .from("watch_history")
    .upsert(
      localHistory.map((item) => ({
        user_id: userId,
        anime_id: item.animeId,
        episode_id: item.episodeId,
        episode_number: item.episodeNumber,
        timestamp: item.timestamp,
        duration: item.duration,
        watched_at: new Date(item.watchedAt).toISOString(),
        title: item.title,
        image: item.image,
      })),
      { onConflict: "user_id,anime_id,episode_id" }
    );
  return { data, error };
}

/**
 * Sync watchlist from localStorage to Supabase
 */
export async function syncWatchlist(
  userId: string,
  localWatchlist: WatchlistItem[]
) {
  const { data, error } = await supabase
    .from("watchlist")
    .upsert(
      localWatchlist.map((item) => ({
        user_id: userId,
        item_id: item.id,
        title: item.title,
        image: item.image,
        type: item.type,
        status: item.status,
        progress: item.progress,
        added_at: new Date(item.addedAt).toISOString(),
      })),
      { onConflict: "user_id,item_id" }
    );
  return { data, error };
}

/**
 * Sync manga progress from localStorage to Supabase
 */
export async function syncMangaProgress(
  userId: string,
  localProgress: MangaProgressItem[]
) {
  const { data, error } = await supabase
    .from("manga_progress")
    .upsert(
      localProgress.map((item) => ({
        user_id: userId,
        manga_id: item.mangaId,
        chapter_id: item.chapterId,
        chapter_number: item.chapterNumber,
        page_number: item.pageNumber,
        total_pages: item.totalPages,
        read_at: new Date(item.readAt).toISOString(),
        title: item.title,
        image: item.image,
      })),
      { onConflict: "user_id,manga_id,chapter_id" }
    );
  return { data, error };
}

/**
 * Get watch history from Supabase
 */
export async function getWatchHistoryFromDB(userId: string) {
  const { data, error } = await supabase
    .from("watch_history")
    .select("*")
    .eq("user_id", userId)
    .order("watched_at", { ascending: false });
  return { data, error };
}

/**
 * Get watchlist from Supabase
 */
export async function getWatchlistFromDB(userId: string) {
  const { data, error } = await supabase
    .from("watchlist")
    .select("*")
    .eq("user_id", userId)
    .order("added_at", { ascending: false });
  return { data, error };
}

/**
 * Get manga progress from Supabase
 */
export async function getMangaProgressFromDB(userId: string) {
  const { data, error } = await supabase
    .from("manga_progress")
    .select("*")
    .eq("user_id", userId)
    .order("read_at", { ascending: false });
  return { data, error };
}

