"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Hls from "hls.js";
import { motion, AnimatePresence } from "motion/react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  SkipForward,
  SkipBack,
  Settings,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { EpisodeWatchData, AnimeEpisode, Subtitle } from "@/lib/api/types";
import { updateWatchHistory, getLatestWatchHistory } from "@/lib/storage/watch-history";

interface VideoPlayerProps {
  watchData: EpisodeWatchData;
  animeId: string;
  episodeId: string;
  episodeNumber: number;
  episodeTitle?: string;
  episodes?: AnimeEpisode[];
  onNextEpisode?: () => void;
  onPrevEpisode?: () => void;
  onServerChange?: (server: string) => void;
  currentServer?: string;
  availableServers?: string[];
}

const STREAMING_SERVICES = [
  { name: "Default", id: "default" },
  { name: "VidStreaming", id: "vidstreaming" },
  { name: "VidCloud", id: "vidcloud" },
];

export function VideoPlayer({
  watchData,
  animeId,
  episodeId,
  episodeNumber,
  episodeTitle,
  episodes = [],
  onNextEpisode,
  onPrevEpisode,
  onServerChange,
  currentServer = "default",
  availableServers = [],
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [selectedSubtitle, setSelectedSubtitle] = useState<number | null>(null);
  const [selectedQuality, setSelectedQuality] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [showEpisodeList, setShowEpisodeList] = useState(false);
  const [showNextEpisodeCard, setShowNextEpisodeCard] = useState(false);

  const controlsTimeoutRef = useRef<NodeJS.Timeout>();
  const latestWatch = getLatestWatchHistory(animeId);

  // Initialize HLS
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !watchData.sources || watchData.sources.length === 0) return;

    const source = watchData.sources[selectedQuality];
    if (!source?.url) return;

    const cleanup = () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };

    if (Hls.isSupported()) {
      cleanup();
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });

      hls.loadSource(source.url);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        // Resume from last position
        if (latestWatch && latestWatch.episodeId === episodeId) {
          video.currentTime = latestWatch.timestamp;
        }
        video.play().catch(console.error);
      });

      hlsRef.current = hls;
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Native HLS support (Safari)
      video.src = source.url;
      if (latestWatch && latestWatch.episodeId === episodeId) {
        video.currentTime = latestWatch.timestamp;
      }
      video.play().catch(console.error);
    }

    return cleanup;
  }, [watchData.sources, selectedQuality, episodeId, latestWatch]);

  // Video event handlers
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => setCurrentTime(video.currentTime);
    const updateDuration = () => setDuration(video.duration);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      setIsPlaying(false);
      if (onNextEpisode) {
        setShowNextEpisodeCard(true);
      }
    };

    // Check for next episode card (10s before end)
    const checkNextEpisode = () => {
      if (duration > 0 && currentTime >= duration - 10 && onNextEpisode) {
        setShowNextEpisodeCard(true);
      }
    };

    video.addEventListener("timeupdate", updateTime);
    video.addEventListener("durationchange", updateDuration);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("ended", handleEnded);

    const interval = setInterval(checkNextEpisode, 1000);

    return () => {
      video.removeEventListener("timeupdate", updateTime);
      video.removeEventListener("durationchange", updateDuration);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("ended", handleEnded);
      clearInterval(interval);
    };
  }, [currentTime, duration, onNextEpisode]);

  // Save progress
  useEffect(() => {
    if (duration > 0 && currentTime > 0) {
      updateWatchHistory({
        animeId,
        episodeId,
        episodeNumber,
        timestamp: currentTime,
        duration,
        title: episodeTitle,
      });
    }
  }, [animeId, episodeId, episodeNumber, currentTime, duration, episodeTitle]);

  // Auto-hide controls
  useEffect(() => {
    if (showControls && isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [showControls, isPlaying]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const video = videoRef.current;
      if (!video) return;

      switch (e.key.toLowerCase()) {
        case " ":
        case "k":
          e.preventDefault();
          togglePlay();
          break;
        case "j":
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 10);
          break;
        case "l":
          e.preventDefault();
          video.currentTime = Math.min(duration, video.currentTime + 10);
          break;
        case "arrowleft":
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 5);
          break;
        case "arrowright":
          e.preventDefault();
          video.currentTime = Math.min(duration, video.currentTime + 5);
          break;
        case "m":
          e.preventDefault();
          toggleMute();
          break;
        case "f":
          e.preventDefault();
          toggleFullscreen();
          break;
        case "arrowup":
          e.preventDefault();
          setVolume(Math.min(1, volume + 0.1));
          break;
        case "arrowdown":
          e.preventDefault();
          setVolume(Math.max(0, volume - 0.1));
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [volume, duration]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const newTime = parseFloat(e.target.value);
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const newVolume = parseFloat(e.target.value);
    video.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
  };

  if (!watchData.sources || watchData.sources.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-muted-foreground">No video sources available</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen bg-black"
      onMouseMove={handleMouseMove}
    >
      <video
        ref={videoRef}
        className="w-full h-full"
        playsInline
        onVolumeChange={(e) => {
          const target = e.target as HTMLVideoElement;
          setVolume(target.volume);
          setIsMuted(target.muted);
        }}
      >
        {watchData.subtitles &&
          watchData.subtitles.map((subtitle, index) => (
            <track
              key={index}
              kind="subtitles"
              srcLang={subtitle.lang}
              label={subtitle.label || subtitle.lang}
              src={subtitle.url}
              default={selectedSubtitle === index}
            />
          ))}
      </video>

      {/* Controls Overlay */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent pointer-events-none"
          >
            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between pointer-events-auto">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.back()}
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowEpisodeList(true)}
                >
                  <Settings className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Center Play Button */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
              <Button
                variant="ghost"
                size="icon"
                className="w-16 h-16 rounded-full bg-background/80"
                onClick={togglePlay}
              >
                {isPlaying ? (
                  <Pause className="h-8 w-8" />
                ) : (
                  <Play className="h-8 w-8 ml-1" />
                )}
              </Button>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 p-4 space-y-2 pointer-events-auto">
              {/* Progress Bar */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-foreground/80 w-12 text-right">
                  {formatTime(currentTime)}
                </span>
                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  value={currentTime}
                  onChange={handleSeek}
                  className="flex-1 h-1 bg-muted rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-xs text-foreground/80 w-12">
                  {formatTime(duration)}
                </span>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={togglePlay}>
                    {isPlaying ? (
                      <Pause className="h-5 w-5" />
                    ) : (
                      <Play className="h-5 w-5" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const video = videoRef.current;
                      if (video) {
                        video.currentTime = Math.max(0, video.currentTime - 10);
                      }
                    }}
                  >
                    <SkipBack className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const video = videoRef.current;
                      if (video) {
                        video.currentTime = Math.min(
                          duration,
                          video.currentTime + 10
                        );
                      }
                    }}
                  >
                    <SkipForward className="h-5 w-5" />
                  </Button>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={toggleMute}>
                      {isMuted ? (
                        <VolumeX className="h-5 w-5" />
                      ) : (
                        <Volume2 className="h-5 w-5" />
                      )}
                    </Button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={volume}
                      onChange={handleVolumeChange}
                      className="w-20 h-1 bg-muted rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {onPrevEpisode && (
                    <Button variant="ghost" size="icon" onClick={onPrevEpisode}>
                      <ChevronLeft className="h-5 w-5" />
                    </Button>
                  )}
                  {onNextEpisode && (
                    <Button variant="ghost" size="icon" onClick={onNextEpisode}>
                      <ChevronRight className="h-5 w-5" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={toggleFullscreen}>
                    {isFullscreen ? (
                      <Minimize className="h-5 w-5" />
                    ) : (
                      <Maximize className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Next Episode Card */}
      <AnimatePresence>
        {showNextEpisodeCard && onNextEpisode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-background/90 backdrop-blur-lg p-6 rounded-lg border border-border pointer-events-auto"
          >
            <p className="text-sm mb-4">Next episode starting soon...</p>
            <div className="flex gap-2">
              <Button onClick={onNextEpisode}>Next Episode</Button>
              <Button variant="outline" onClick={() => setShowNextEpisodeCard(false)}>
                Cancel
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Episode List Sheet */}
      <Sheet open={showEpisodeList} onOpenChange={setShowEpisodeList}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Episodes</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-2 max-h-[80vh] overflow-y-auto">
            {episodes.map((ep) => (
              <Button
                key={ep.id}
                variant={ep.number === episodeNumber ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => {
                  router.push(`/anime/${animeId}/episode/${ep.number}`);
                }}
              >
                Episode {ep.number} {ep.title && `- ${ep.title}`}
              </Button>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

