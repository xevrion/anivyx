"use client";

import { motion } from "motion/react";
import { AnimeCard } from "@/components/anime/AnimeCard";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import type { AnimeSearchResult } from "@/lib/api/types";
import { getLatestWatchHistory } from "@/lib/storage/watch-history";

interface ContentRowProps {
  title: string;
  items: AnimeSearchResult[];
  type?: "anime" | "manga";
}

export function ContentRow({ title, items, type = "anime" }: ContentRowProps) {
  if (items.length === 0) return null;

  return (
    <section className="space-y-4">
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-2xl font-bold"
      >
        {title}
      </motion.h2>
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-4 pb-4">
          {items.map((item, index) => {
            const latestWatch = getLatestWatchHistory(item.id);
            const progress = latestWatch
              ? (latestWatch.timestamp / latestWatch.duration) * 100
              : undefined;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="inline-block w-[200px] shrink-0"
              >
                <AnimeCard
                  anime={item}
                  progress={progress}
                  episodeNumber={latestWatch?.episodeNumber}
                  showProgress={!!latestWatch}
                />
              </motion.div>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </section>
  );
}

