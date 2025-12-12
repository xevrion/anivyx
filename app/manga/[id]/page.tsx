"use client";

import { use } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { BookOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMangaInfo } from "@/hooks/use-manga";
import { isInWatchlist, addToWatchlist, removeFromWatchlist } from "@/lib/storage/watchlist";
import { getLatestMangaProgress } from "@/lib/storage/manga-progress";
import { useState, useEffect } from "react";

export default function MangaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: manga, isLoading, error } = useMangaInfo(id);
  const [inWatchlist, setInWatchlist] = useState(false);

  useEffect(() => {
    if (id) {
      setInWatchlist(isInWatchlist(id));
    }
  }, [id]);

  const handleWatchlistToggle = () => {
    if (!manga) return;
    if (inWatchlist) {
      removeFromWatchlist(id);
    } else {
      addToWatchlist({
        id,
        title: manga.title,
        image: manga.image || "",
        type: "manga",
      });
    }
    setInWatchlist(!inWatchlist);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          <Skeleton className="w-full md:w-1/3 aspect-poster" />
          <div className="flex-1 space-y-4">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !manga) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-muted-foreground">Manga not found</p>
      </div>
    );
  }

  const genres = Array.isArray(manga.genres)
    ? manga.genres
    : typeof manga.genres === "string"
    ? manga.genres.split(",").map((g) => g.trim())
    : [];

  const latestProgress = getLatestMangaProgress(id);
  const firstChapter = manga.chapters?.[0];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative h-[50vh] min-h-[300px] overflow-hidden">
        {manga.image && (
          <Image
            src={manga.image}
            alt={manga.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="container mx-auto px-4 -mt-24 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row gap-8 pb-12"
        >
          {/* Cover */}
          <div className="w-full md:w-1/3 shrink-0">
            <div className="relative aspect-poster rounded-lg overflow-hidden shadow-elevated">
              {manga.image && (
                <Image
                  src={manga.image}
                  alt={manga.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 space-y-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{manga.title}</h1>
              {genres.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {genres.map((genre) => (
                    <span
                      key={genre}
                      className="px-3 py-1 text-sm bg-secondary rounded-full"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {manga.description && (
              <div>
                <h2 className="text-xl font-bold mb-2">Description</h2>
                <p className="text-muted-foreground leading-relaxed">
                  {manga.description}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              {latestProgress ? (
                <Link
                  href={`/manga/${id}/chapter/${latestProgress.chapterId}`}
                >
                  <Button size="lg">
                    <BookOpen className="h-5 w-5 mr-2" />
                    Continue Reading
                  </Button>
                </Link>
              ) : firstChapter ? (
                <Link href={`/manga/${id}/chapter/${firstChapter.id}`}>
                  <Button size="lg">
                    <BookOpen className="h-5 w-5 mr-2" />
                    Start Reading
                  </Button>
                </Link>
              ) : null}
              <Button
                variant="outline"
                size="lg"
                onClick={handleWatchlistToggle}
              >
                <Plus className="h-5 w-5 mr-2" />
                {inWatchlist ? "Remove from List" : "Add to List"}
              </Button>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-border">
              {manga.type && (
                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-medium">{manga.type}</p>
                </div>
              )}
              {manga.status && (
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-medium">{manga.status}</p>
                </div>
              )}
              {manga.totalChapters && (
                <div>
                  <p className="text-sm text-muted-foreground">Chapters</p>
                  <p className="font-medium">{manga.totalChapters}</p>
                </div>
              )}
              {manga.rating && (
                <div>
                  <p className="text-sm text-muted-foreground">Rating</p>
                  <p className="font-medium">{manga.rating}</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Chapters */}
        {manga.chapters && manga.chapters.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Chapters</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {manga.chapters.map((chapter) => {
                const isRead =
                  latestProgress &&
                  chapter.chapterNumber &&
                  latestProgress.chapterNumber >= chapter.chapterNumber;

                return (
                  <Link
                    key={chapter.id}
                    href={`/manga/${id}/chapter/${chapter.id}`}
                  >
                    <Card
                      className={`cursor-pointer transition-all ${
                        isRead ? "opacity-70" : ""
                      }`}
                    >
                      <CardContent className="p-4">
                        <p className="font-medium">
                          Chapter {chapter.chapterNumber || chapter.id}
                        </p>
                        {chapter.title && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                            {chapter.title}
                          </p>
                        )}
                        {isRead && (
                          <p className="text-xs text-muted-foreground mt-2">
                            ✓ Read
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

