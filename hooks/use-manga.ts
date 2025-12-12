import useSWR from "swr";
import {
  searchManga,
  getMangaInfo,
  getMangaChapter,
  getPopularManga,
} from "@/lib/api/consumet";
import type {
  MangaSearchResponse,
  MangaInfo,
  MangaChapterData,
} from "@/lib/api/types";

/**
 * Search manga
 */
export function useSearchManga(query: string | null) {
  return useSWR<MangaSearchResponse>(
    query ? ["manga-search", query] : null,
    ([, q]) => searchManga(q),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1 minute
    }
  );
}

/**
 * Get manga info by ID
 */
export function useMangaInfo(id: string | null) {
  return useSWR<MangaInfo>(
    id ? ["manga-info", id] : null,
    ([, mangaId]) => getMangaInfo(mangaId),
    {
      revalidateOnFocus: false,
      dedupingInterval: 300000, // 5 minutes
    }
  );
}

/**
 * Get manga chapter pages
 */
export function useMangaChapter(chapterId: string | null) {
  return useSWR<MangaChapterData>(
    chapterId ? ["manga-chapter", chapterId] : null,
    ([, chId]) => getMangaChapter(chId),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1 minute
    }
  );
}

/**
 * Get popular manga
 */
export function usePopularManga(page: number = 1) {
  return useSWR<MangaSearchResponse>(
    ["popular-manga", page],
    ([, p]) => getPopularManga(p),
    {
      revalidateOnFocus: false,
      dedupingInterval: 300000, // 5 minutes
    }
  );
}

