"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Play, Plus, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AnimeInfo } from "@/lib/api/types";

interface HeroSectionProps {
  anime: AnimeInfo;
}

export function HeroSection({ anime }: HeroSectionProps) {
  const genres = Array.isArray(anime.genres)
    ? anime.genres
    : typeof anime.genres === "string"
    ? anime.genres.split(",").map((g) => g.trim())
    : [];

  return (
    <section className="relative h-[85vh] min-h-[600px] w-full overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        {anime.image && (
          <Image
            src={anime.image}
            alt={anime.title}
            fill
            className="object-cover object-center"
            priority
            sizes="100vw"
          />
        )}
        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        <div className="absolute inset-0 bg-background/20" />
      </div>

      {/* Content */}
      <div className="relative h-full container mx-auto px-6 flex items-end pb-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="max-w-2xl"
        >
          {anime.type && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-sm font-medium text-muted-foreground mb-2 tracking-widest uppercase"
            >
              {anime.type}
            </motion.p>
          )}

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="font-display text-6xl md:text-7xl lg:text-8xl tracking-wider mb-4 text-shadow-strong"
          >
            {anime.title}
          </motion.h1>

          {genres.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap gap-2 mb-4"
            >
              {genres.slice(0, 3).map((genre) => (
                <span
                  key={genre}
                  className="px-3 py-1 text-xs font-medium bg-secondary/80 rounded-full text-secondary-foreground"
                >
                  {genre}
                </span>
              ))}
            </motion.div>
          )}

          {anime.description && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-base md:text-lg text-muted-foreground leading-relaxed mb-8 line-clamp-3"
            >
              {anime.description}
            </motion.p>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap gap-4"
          >
            <Link href={`/anime/${anime.id}/episode/1`}>
              <Button size="lg" className="group">
                <Play className="h-5 w-5 mr-2 transition-transform group-hover:scale-110" />
                Watch Now
              </Button>
            </Link>
            <Button variant="outline" size="lg">
              <Plus className="h-5 w-5 mr-2" />
              Add to List
            </Button>
            <Link href={`/anime/${anime.id}`}>
              <Button variant="outline" size="lg">
                <Info className="h-5 w-5 mr-2" />
                Details
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

