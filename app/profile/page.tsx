"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import {
  getWatchlist,
  removeFromWatchlist,
  type WatchlistItem,
} from "@/lib/storage/watchlist";
import {
  getWatchHistory,
  removeWatchHistory,
  type WatchHistoryItem,
} from "@/lib/storage/watch-history";
import {
  getMangaProgress,
  removeMangaProgress,
  type MangaProgressItem,
} from "@/lib/storage/manga-progress";
import { getContinueWatching } from "@/lib/storage/watch-history";
import { getContinueReading } from "@/lib/storage/manga-progress";

export default function ProfilePage() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [mangaProgress, setMangaProgress] = useState<MangaProgressItem[]>([]);
  const [continueWatching, setContinueWatching] = useState<WatchHistoryItem[]>([]);
  const [continueReading, setContinueReading] = useState<MangaProgressItem[]>([]);

  useEffect(() => {
    setWatchlist(getWatchlist());
    setHistory(getWatchHistory());
    setMangaProgress(getMangaProgress());
    setContinueWatching(getContinueWatching());
    setContinueReading(getContinueReading());
  }, []);

  const handleRemoveFromWatchlist = (id: string) => {
    removeFromWatchlist(id);
    setWatchlist(getWatchlist());
  };

  const handleRemoveHistory = (animeId: string, episodeId?: string) => {
    removeWatchHistory(animeId, episodeId);
    setHistory(getWatchHistory());
    setContinueWatching(getContinueWatching());
  };

  const handleRemoveMangaProgress = (mangaId: string, chapterId?: string) => {
    removeMangaProgress(mangaId, chapterId);
    setMangaProgress(getMangaProgress());
    setContinueReading(getContinueReading());
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Profile</h1>

      <Tabs defaultValue="continue" className="space-y-6">
        <TabsList>
          <TabsTrigger value="continue">Continue</TabsTrigger>
          <TabsTrigger value="watchlist">Watchlist</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="manga">Manga Progress</TabsTrigger>
        </TabsList>

        {/* Continue Watching/Reading */}
        <TabsContent value="continue" className="space-y-6">
          {continueWatching.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Continue Watching</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {continueWatching.map((item) => (
                  <Card key={`${item.animeId}-${item.episodeId}`}>
                    {item.image && (
                      <div className="relative aspect-poster">
                        <Image
                          src={item.image}
                          alt={item.title || "Anime"}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                        />
                      </div>
                    )}
                    <CardContent className="p-4">
                      <Link href={`/anime/${item.animeId}/episode/${item.episodeNumber}`}>
                        <p className="font-medium text-sm line-clamp-2 mb-1">
                          {item.title || "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Episode {item.episodeNumber}
                        </p>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {continueReading.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Continue Reading</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {continueReading.map((item) => (
                  <Card key={`${item.mangaId}-${item.chapterId}`}>
                    {item.image && (
                      <div className="relative aspect-poster">
                        <Image
                          src={item.image}
                          alt={item.title || "Manga"}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                        />
                      </div>
                    )}
                    <CardContent className="p-4">
                      <Link href={`/manga/${item.mangaId}/chapter/${item.chapterId}`}>
                        <p className="font-medium text-sm line-clamp-2 mb-1">
                          {item.title || "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Chapter {item.chapterNumber}
                        </p>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {continueWatching.length === 0 && continueReading.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p>No continue watching or reading items</p>
            </div>
          )}
        </TabsContent>

        {/* Watchlist */}
        <TabsContent value="watchlist" className="space-y-4">
          {watchlist.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {watchlist.map((item) => (
                <Card key={item.id}>
                  {item.image && (
                    <div className="relative aspect-poster">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                      />
                    </div>
                  )}
                  <CardContent className="p-4">
                    <Link href={`/${item.type}/${item.id}`}>
                      <p className="font-medium text-sm line-clamp-2 mb-2">
                        {item.title}
                      </p>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveFromWatchlist(item.id)}
                      className="w-full"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Remove
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>Your watchlist is empty</p>
            </div>
          )}
        </TabsContent>

        {/* History */}
        <TabsContent value="history" className="space-y-4">
          {history.length > 0 ? (
            <div className="space-y-2">
              {history.map((item) => (
                <Card key={`${item.animeId}-${item.episodeId}`}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex-1">
                      <Link href={`/anime/${item.animeId}/episode/${item.episodeNumber}`}>
                        <p className="font-medium">
                          {item.title || "Unknown"} - Episode {item.episodeNumber}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Watched {new Date(item.watchedAt).toLocaleDateString()}
                        </p>
                      </Link>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveHistory(item.animeId, item.episodeId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>No watch history</p>
            </div>
          )}
        </TabsContent>

        {/* Manga Progress */}
        <TabsContent value="manga" className="space-y-4">
          {mangaProgress.length > 0 ? (
            <div className="space-y-2">
              {mangaProgress.map((item) => (
                <Card key={`${item.mangaId}-${item.chapterId}`}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex-1">
                      <Link href={`/manga/${item.mangaId}/chapter/${item.chapterId}`}>
                        <p className="font-medium">
                          {item.title || "Unknown"} - Chapter {item.chapterNumber}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Page {item.pageNumber} / {item.totalPages}
                        </p>
                      </Link>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        handleRemoveMangaProgress(item.mangaId, item.chapterId)
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>No manga reading progress</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

