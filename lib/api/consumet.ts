import axios, { AxiosError } from "axios";
import type {
  AnimeSearchResponse,
  AnimeInfo,
  EpisodeWatchData,
  MangaSearchResponse,
  MangaInfo,
  MangaChapterData,
} from "./types";

const CONSUMET_BASE_URL = "https://consumet-api-4m21.onrender.com";
const ANIME_BASE = `${CONSUMET_BASE_URL}/anime/zoro`;
const MANGA_BASE = `${CONSUMET_BASE_URL}/manga/mangadex`;

// Create axios instance with default config
const apiClient = axios.create({
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Error handling utility
function handleApiError(error: unknown): never {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    if (axiosError.response) {
      throw new Error(
        `API Error: ${axiosError.response.status} - ${axiosError.response.statusText}`
      );
    } else if (axiosError.request) {
      throw new Error("Network Error: No response from server");
    }
  }
  throw new Error("An unexpected error occurred");
}

/**
 * Search for anime
 */
export async function searchAnime(query: string): Promise<AnimeSearchResponse> {
  try {
    const response = await apiClient.get<AnimeSearchResponse>(
      `${ANIME_BASE}/${encodeURIComponent(query)}`
    );
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

/**
 * Get anime information by ID
 */
export async function getAnimeInfo(id: string): Promise<AnimeInfo> {
  try {
    const response = await apiClient.get<AnimeInfo>(`${ANIME_BASE}/info`, {
      params: { id },
    });
    
    // Normalize genres to array
    if (response.data.genres && typeof response.data.genres === "string") {
      response.data.genres = response.data.genres
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean);
    }
    
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

/**
 * Get episode watch data (sources, subtitles, etc.)
 */
export async function getEpisodeWatchData(
  episodeId: string,
  server?: string
): Promise<EpisodeWatchData> {
  try {
    const params = server ? { server } : {};
    const response = await apiClient.get<EpisodeWatchData>(
      `${ANIME_BASE}/watch/${episodeId}`,
      { params }
    );
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

/**
 * Get trending/popular anime
 */
export async function getTrendingAnime(
  page: number = 1
): Promise<AnimeSearchResponse> {
  try {
    const response = await apiClient.get<AnimeSearchResponse>(
      `${ANIME_BASE}/trending`,
      { params: { page } }
    );
    return response.data;
  } catch (error) {
    // Fallback to search if trending endpoint doesn't exist
    return searchAnime("trending");
  }
}

/**
 * Get recent/popular anime
 */
export async function getPopularAnime(
  page: number = 1
): Promise<AnimeSearchResponse> {
  try {
    const response = await apiClient.get<AnimeSearchResponse>(
      `${ANIME_BASE}/popular`,
      { params: { page } }
    );
    return response.data;
  } catch (error) {
    // Fallback to search if popular endpoint doesn't exist
    return searchAnime("popular");
  }
}

/**
 * Search for manga
 */
export async function searchManga(query: string): Promise<MangaSearchResponse> {
  try {
    const response = await apiClient.get<MangaSearchResponse>(
      `${MANGA_BASE}/${encodeURIComponent(query)}`
    );
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

/**
 * Get manga information by ID
 */
export async function getMangaInfo(id: string): Promise<MangaInfo> {
  try {
    const response = await apiClient.get<MangaInfo>(
      `${MANGA_BASE}/info/${id}`
    );
    
    // Normalize genres to array
    if (response.data.genres && typeof response.data.genres === "string") {
      response.data.genres = response.data.genres
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean);
    }
    
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

/**
 * Get manga chapter pages
 */
export async function getMangaChapter(
  chapterId: string
): Promise<MangaChapterData> {
  try {
    const response = await apiClient.get<MangaChapterData>(
      `${MANGA_BASE}/read/${chapterId}`
    );
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

/**
 * Get popular/recent manga
 */
export async function getPopularManga(
  page: number = 1
): Promise<MangaSearchResponse> {
  try {
    const response = await apiClient.get<MangaSearchResponse>(
      `${MANGA_BASE}/popular`,
      { params: { page } }
    );
    return response.data;
  } catch (error) {
    // Fallback to search if popular endpoint doesn't exist
    return searchManga("popular");
  }
}

