"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Settings, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { MangaChapterData } from "@/lib/api/types";
import { updateMangaProgress, getLatestMangaProgress } from "@/lib/storage/manga-progress";

interface MangaReaderProps {
  chapter: MangaChapterData;
  mangaId: string;
  chapterId: string;
  chapterNumber: number;
  onNextChapter?: () => void;
  onPrevChapter?: () => void;
}

type ReadingMode = "vertical" | "horizontal";

export function MangaReader({
  chapter,
  mangaId,
  chapterId,
  chapterNumber,
  onNextChapter,
  onPrevChapter,
}: MangaReaderProps) {
  const [readingMode, setReadingMode] = useState<ReadingMode>("vertical");
  const [currentPage, setCurrentPage] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [pageFit, setPageFit] = useState<"width" | "height" | "contain">("width");
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout>();

  const pages = chapter.pages || [];
  const latestProgress = getLatestMangaProgress(mangaId);

  // Initialize from progress
  useEffect(() => {
    if (latestProgress && latestProgress.chapterId === chapterId) {
      const pageIndex = pages.findIndex((p) => p.page === latestProgress.pageNumber);
      if (pageIndex >= 0) {
        setCurrentPage(pageIndex);
      }
    }
  }, [latestProgress, chapterId, pages]);

  // Save progress
  useEffect(() => {
    if (pages.length > 0 && currentPage < pages.length) {
      const page = pages[currentPage];
      updateMangaProgress({
        mangaId,
        chapterId,
        chapterNumber,
        pageNumber: page.page,
        totalPages: pages.length,
        title: chapter.title,
      });
    }
  }, [currentPage, pages, mangaId, chapterId, chapterNumber, chapter.title]);

  // Auto-hide controls
  useEffect(() => {
    if (showControls) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [showControls]);

  const handleMouseMove = () => {
    setShowControls(true);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (readingMode === "vertical") {
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        nextPage();
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        prevPage();
      }
    } else {
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        nextPage();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prevPage();
      }
    }
  };

  const nextPage = () => {
    if (currentPage < pages.length - 1) {
      setCurrentPage(currentPage + 1);
    } else if (onNextChapter) {
      onNextChapter();
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    } else if (onPrevChapter) {
      onPrevChapter();
    }
  };

  if (pages.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-muted-foreground">No pages available</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-background overflow-hidden"
      onMouseMove={handleMouseMove}
      onKeyDown={handleKeyPress}
      tabIndex={0}
    >
      {/* Controls Overlay */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none z-10"
          >
            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-b border-border p-4 pointer-events-auto">
              <div className="container mx-auto flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h1 className="font-bold text-lg">{chapter.title}</h1>
                  <span className="text-sm text-muted-foreground">
                    Page {currentPage + 1} / {pages.length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Settings className="h-5 w-5" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent>
                      <SheetHeader>
                        <SheetTitle>Reader Settings</SheetTitle>
                      </SheetHeader>
                      <div className="mt-6 space-y-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">
                            Reading Mode
                          </label>
                          <Select
                            value={readingMode}
                            onValueChange={(value) =>
                              setReadingMode(value as ReadingMode)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="vertical">Vertical Scroll</SelectItem>
                              <SelectItem value="horizontal">Horizontal Page Turn</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">
                            Page Fit
                          </label>
                          <Select
                            value={pageFit}
                            onValueChange={(value) =>
                              setPageFit(value as "width" | "height" | "contain")
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="width">Fit Width</SelectItem>
                              <SelectItem value="height">Fit Height</SelectItem>
                              <SelectItem value="contain">Contain</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </div>
            </div>

            {/* Navigation Buttons */}
            {readingMode === "horizontal" && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-auto"
                  onClick={prevPage}
                  disabled={currentPage === 0 && !onPrevChapter}
                >
                  <ChevronLeft className="h-8 w-8" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-auto"
                  onClick={nextPage}
                  disabled={
                    currentPage === pages.length - 1 && !onNextChapter
                  }
                >
                  <ChevronRight className="h-8 w-8" />
                </Button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reader Content */}
      <div
        className={`h-full overflow-auto ${
          readingMode === "vertical" ? "scrollbar-hide" : ""
        }`}
      >
        {readingMode === "vertical" ? (
          <div className="flex flex-col items-center gap-4 py-4">
            {pages.map((page, index) => (
              <motion.div
                key={page.page}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="relative w-full"
                style={{
                  minHeight: pageFit === "height" ? "100vh" : "auto",
                }}
              >
                <Image
                  src={page.img}
                  alt={`Page ${page.page}`}
                  width={1200}
                  height={1600}
                  className={`w-full ${
                    pageFit === "width"
                      ? "h-auto"
                      : pageFit === "height"
                      ? "h-screen object-contain"
                      : "h-auto object-contain"
                  }`}
                  loading={index <= currentPage + 2 ? "eager" : "lazy"}
                  sizes="100vw"
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.3 }}
                className="relative w-full h-full flex items-center justify-center"
              >
                <Image
                  src={pages[currentPage].img}
                  alt={`Page ${pages[currentPage].page}`}
                  fill
                  className={`object-${pageFit}`}
                  priority
                  sizes="100vw"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

