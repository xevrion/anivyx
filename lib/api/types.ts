// TypeScript interfaces for Consumet API responses

export interface AnimeSearchResult {
  id: string;
  title: string;
  image: string;
  releaseDate?: string;
  subOrDub?: "sub" | "dub";
  type?: string;
  url?: string;
}

export interface AnimeSearchResponse {
  currentPage: number;
  hasNextPage: boolean;
  results: AnimeSearchResult[];
}

export interface AnimeEpisode {
  id: string;
  number: number;
  title?: string;
  description?: string;
  image?: string;
  url?: string;
}

export interface AnimeInfo {
  id: string;
  title: string;
  image: string;
  description?: string;
  type?: string;
  status?: "Ongoing" | "Completed" | "Upcoming";
  releaseDate?: string;
  rating?: number | string;
  genres?: string[] | string;
  episodes?: AnimeEpisode[];
  totalEpisodes?: number;
  subOrDub?: "sub" | "dub";
  studios?: string[];
  duration?: number;
  season?: string;
  year?: number;
}

export interface StreamingSource {
  url: string;
  quality?: string;
  isM3U8?: boolean;
}

export interface Subtitle {
  url: string;
  lang: string;
  label?: string;
}

export interface EpisodeWatchData {
  headers?: Record<string, string>;
  sources: StreamingSource[];
  subtitles?: Subtitle[];
  download?: string;
  title?: string;
  description?: string;
}

export interface MangaSearchResult {
  id: string;
  title: string;
  image?: string;
  releaseDate?: string;
  type?: string;
  url?: string;
}

export interface MangaSearchResponse {
  currentPage: number;
  hasNextPage: boolean;
  results: MangaSearchResult[];
}

export interface MangaChapter {
  id: string;
  title: string;
  chapterNumber?: number;
  releaseDate?: string;
}

export interface MangaInfo {
  id: string;
  title: string;
  image?: string;
  description?: string;
  type?: string;
  status?: "Ongoing" | "Completed" | "Upcoming";
  releaseDate?: string;
  rating?: number | string;
  genres?: string[] | string;
  chapters?: MangaChapter[];
  totalChapters?: number;
  authors?: string[];
  altTitles?: string[];
}

export interface MangaPage {
  img: string;
  page: number;
}

export interface MangaChapterData {
  id: string;
  title: string;
  pages: MangaPage[];
}

