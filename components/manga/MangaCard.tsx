"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { BookOpen } from "lucide-react";
import type { MangaSearchResult } from "@/lib/api/types";

interface MangaCardProps {
  manga: MangaSearchResult;
  progress?: number;
  chapterNumber?: number;
  showProgress?: boolean;
}

export function MangaCard({
  manga,
  progress,
  chapterNumber,
  showProgress = false,
}: MangaCardProps) {
  const href = `/manga/${manga.id}`;

  return (
    <Link href={href}>
      <motion.div
        whileHover={{ scale: 1.03 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="group relative aspect-poster rounded-lg overflow-hidden bg-card shadow-card cursor-pointer"
      >
        {/* Image */}
        <div className="relative w-full h-full">
          <Image
            src={manga.image || "/placeholder.svg"}
            alt={manga.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          />
        </div>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 gradient-card opacity-80 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Read Icon on Hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <motion.div
            initial={{ scale: 0.8 }}
            whileHover={{ scale: 1 }}
            className="w-14 h-14 rounded-full bg-foreground/90 flex items-center justify-center shadow-elevated"
          >
            <BookOpen className="h-6 w-6 text-background" />
          </motion.div>
        </div>

        {/* Progress Bar */}
        {showProgress && progress !== undefined && progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted/50">
            <div
              className="h-full bg-foreground transition-all duration-300"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        )}

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          {chapterNumber && (
            <p className="text-xs font-medium text-muted-foreground mb-1">
              Chapter {chapterNumber}
            </p>
          )}
          <h3 className="font-medium text-sm md:text-base text-foreground line-clamp-2 text-shadow">
            {manga.title}
          </h3>
        </div>
      </motion.div>
    </Link>
  );
}

