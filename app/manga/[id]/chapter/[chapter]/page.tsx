"use client";

import { use } from "react";
import { useMangaInfo, useMangaChapter } from "@/hooks/use-manga";
import { MangaReader } from "@/components/manga/MangaReader";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";

export default function MangaReaderPage({
  params,
}: {
  params: Promise<{ id: string; chapter: string }>;
}) {
  const resolvedParams = use(params);
  const { id, chapter } = resolvedParams;
  const router = useRouter();

  const { data: manga, isLoading: mangaLoading } = useMangaInfo(id);
  const { data: chapterData, isLoading: chapterLoading } = useMangaChapter(chapter);

  const currentChapterIndex = manga?.chapters?.findIndex((c) => c.id === chapter);
  const nextChapter =
    currentChapterIndex !== undefined &&
    currentChapterIndex >= 0 &&
    manga?.chapters?.[currentChapterIndex + 1];
  const prevChapter =
    currentChapterIndex !== undefined &&
    currentChapterIndex > 0 &&
    manga?.chapters?.[currentChapterIndex - 1];

  const currentChapter = manga?.chapters?.find((c) => c.id === chapter);

  const handleNextChapter = () => {
    if (nextChapter) {
      router.push(`/manga/${id}/chapter/${nextChapter.id}`);
    }
  };

  const handlePrevChapter = () => {
    if (prevChapter) {
      router.push(`/manga/${id}/chapter/${prevChapter.id}`);
    }
  };

  if (mangaLoading || chapterLoading || !chapterData) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }

  if (!currentChapter || !chapterData) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Chapter not found</p>
      </div>
    );
  }

  return (
    <MangaReader
      chapter={chapterData}
      mangaId={id}
      chapterId={chapter}
      chapterNumber={currentChapter.chapterNumber || 0}
      onNextChapter={nextChapter ? handleNextChapter : undefined}
      onPrevChapter={prevChapter ? handlePrevChapter : undefined}
    />
  );
}

