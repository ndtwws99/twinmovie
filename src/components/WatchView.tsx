import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Heart,
  Lightbulb,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Youtube,
} from 'lucide-react';
import { CommentItem, Movie, UserCultivationState } from '../types';
import { REALMS, formatNumber, getRealmByIndex, getSpiritRoot } from '../data/cultivation';
import { getYouTubeEmbedUrl } from '../lib/youtube';
import { PosterArtwork } from './PosterArtwork';
import { CultivatorName } from './CultivatorName';

interface WatchViewProps {
  movie: Movie;
  episodeNumber: number;
  user: UserCultivationState;
  comments: CommentItem[];
  onBack: () => void;
  onSelectEpisode: (ep: number) => void;
  onToggleFavorite: (movieId: string) => void;
  onToggleLike: (movieId: string) => void;
  onWatchTick: (movieId: string, episode: number, percent: number) => void;
  onAddComment: (movieId: string, content: string) => void;
}

const SPEED_OPTIONS = [1, 1.25, 1.5, 2];
const QUALITY_OPTIONS = ['4K', '1080p', '720p'] as const;

export const WatchView: React.FC<WatchViewProps> = ({
  movie,
  episodeNumber,
  user,
  comments,
  onBack,
  onSelectEpisode,
  onToggleFavorite,
  onToggleLike,
  onWatchTick,
  onAddComment,
}) => {
  const episode =
    movie.episodes.find((e) => e.number === episodeNumber) ?? movie.episodes[0];
  const totalSeconds = (episode?.durationMin ?? movie.episodeDurationMin) * 60;

  const savedHistory = user.watchHistory[movie.id];
  const initialSeconds =
    savedHistory && savedHistory.episode === episodeNumber
      ? Math.floor((savedHistory.percent / 100) * totalSeconds)
      : 0;

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentSeconds, setCurrentSeconds] = useState(initialSeconds);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [quality, setQuality] = useState<(typeof QUALITY_OPTIONS)[number]>('1080p');
  const [isMuted, setIsMuted] = useState(false);
  const [lightsOff, setLightsOff] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [sessionXpGained, setSessionXpGained] = useState(0);

  const playerBoxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tickCounterRef = useRef(0);
  const latestSecondsRef = useRef(currentSeconds);
  latestSecondsRef.current = currentSeconds;

  // Reset position when switching movie or episode
  useEffect(() => {
    const hist = user.watchHistory[movie.id];
    const startSec =
      hist && hist.episode === episodeNumber
        ? Math.floor((hist.percent / 100) * totalSeconds)
        : 0;
    setCurrentSeconds(startSec);
    setIsPlaying(true);
    tickCounterRef.current = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movie.id, episodeNumber]);

  // Playback timer & cultivation XP tick every 5 real seconds while playing
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentSeconds((prev) => {
        const next = Math.min(totalSeconds, prev + playbackSpeed);
        if (next >= totalSeconds) {
          setIsPlaying(false);
        }
        return next;
      });
      tickCounterRef.current += 1;
      if (tickCounterRef.current >= 5) {
        tickCounterRef.current = 0;
        const pct = Math.min(100, Math.round((latestSecondsRef.current / totalSeconds) * 100));
        onWatchTick(movie.id, episodeNumber, pct);
        setSessionXpGained((s) => s + (user.spiritRoot === 'kim' ? 14 : 12));
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, playbackSpeed, totalSeconds, movie.id, episodeNumber, onWatchTick, user.spiritRoot]);

  // Ambient qi particle layer on the cinema player canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const particles = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 97) % 1280,
      y: (i * 53) % 720,
      r: 1.2 + (i % 3) * 0.9,
      vx: 0.25 + (i % 4) * 0.14,
      vy: -0.18 - (i % 3) * 0.1,
      alpha: 0.2 + (i % 5) * 0.12,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const speedFactor = isPlaying ? playbackSpeed : 0.15;

      for (const p of particles) {
        p.x += p.vx * speedFactor;
        p.y += p.vy * speedFactor;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = movie.motif.accent;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, [isPlaying, playbackSpeed, movie.motif.accent]);

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = Math.floor(sec % 60);
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleFullscreen = () => {
    const el = playerBoxRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(movie.id, trimmed);
    setCommentText('');
  };

  const isFav = user.favorites.includes(movie.id);
  const isLiked = user.likedMovies.includes(movie.id);
  const progressPct = Math.min(100, (currentSeconds / totalSeconds) * 100);
  const currentRealm = getRealmByIndex(user.realmIndex);
  const rootInfo = getSpiritRoot(user.spiritRoot);

  const epIndex = movie.episodes.findIndex((e) => e.number === episodeNumber);
  const prevEpisode = epIndex < movie.episodes.length - 1 ? movie.episodes[epIndex + 1] : null;
  const nextEpisode = epIndex > 0 ? movie.episodes[epIndex - 1] : null;

  return (
    <div className="space-y-6">
      {/* Lights-off dim overlay */}
      {lightsOff && (
        <div
          onClick={() => setLightsOff(false)}
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-black/88 transition-opacity"
        />
      )}

      {/* Top breadcrumb bar */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span className="sm:hidden">Kho phim</span>
          <span className="hidden sm:inline">Quay lại kho phim</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="tabular-nums truncate whitespace-nowrap">
            <span className="hidden lg:inline">
              {isPlaying ? 'Đang hấp thu linh khí' : 'Tạm dừng tu luyện'} ·{' '}
            </span>
            +{sessionXpGained} tu vi
            <span className="hidden sm:inline"> phiên này</span>
          </span>
        </div>
      </div>

      {/* Main Theater Grid: Mobile/Tablet stacks Player+Info -> Danh sách tập -> Bình luận; Desktop puts Danh sách tập sticky on the right */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        {/* 1. Cinema Player + Movie Info */}
        <div className="min-w-0 space-y-6 lg:col-start-1 lg:row-start-1">
          {/* Player Container */}
          {episode?.youtubeId ? (
            <div className={`space-y-2.5 ${lightsOff ? 'relative z-40' : ''}`}>
              <div
                ref={playerBoxRef}
                className={`relative rounded-2xl overflow-hidden bg-black border border-zinc-800 aspect-video ${
                  lightsOff ? 'ring-1 ring-amber-500/35' : ''
                }`}
              >
                <iframe
                  key={episode.youtubeId}
                  src={getYouTubeEmbedUrl(episode.youtubeId)}
                  title={`${movie.title} — ${episode.title}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 px-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <Youtube className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="truncate">Nguồn phát YouTube · {episode.title}</span>
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPlaying ? 'Tạm dừng tu vi' : 'Tiếp tục tu vi'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightsOff((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                    {lightsOff ? 'Bật đèn' : 'Tắt đèn'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              ref={playerBoxRef}
              className={`relative rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 aspect-video select-none ${
                lightsOff ? 'z-40 ring-1 ring-amber-500/30' : ''
              }`}
            >
              {/* Background Cinema Keyframe with subtle Ken Burns drift when playing */}
              <div
                className={`absolute inset-0 transition-transform duration-[8000ms] ease-linear ${
                  isPlaying ? 'scale-105' : 'scale-100'
                }`}
              >
                <PosterArtwork movie={movie} variant="hero" className="w-full h-full object-cover opacity-80" />
              </div>

              {/* Animated spiritual qi particles */}
              <canvas
                ref={canvasRef}
                width={1280}
                height={720}
                className="absolute inset-0 w-full h-full pointer-events-none"
              />

              {/* Measured Cinema Scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/45"
              />

              {/* Top Episode Title Strip */}
              <div className="absolute inset-x-0 top-0 p-4 sm:p-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-zinc-300/90 truncate">
                    {movie.title} · {quality}
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-white truncate">
                    {episode?.title ?? `Tập ${episodeNumber}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightsOff((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/50 hover:bg-black/75 text-xs text-zinc-200 backdrop-blur-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {lightsOff ? 'Bật đèn' : 'Tắt đèn'}
                </button>
              </div>

              {/* Center Play/Pause Overlay Button */}
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Tạm dừng' : 'Phát phim'}
                className="absolute inset-0 flex items-center justify-center group cursor-pointer"
              >
                <span
                  className={`w-16 h-16 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white transition-all duration-150 ${
                    isPlaying ? 'opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-100' : 'opacity-100 scale-100'
                  }`}
                >
                  {isPlaying ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 fill-current ml-0.5" />}
                </span>
              </button>

              {/* Bottom Controls Bar */}
              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 lg:p-5 space-y-2 sm:space-y-3">
                {/* Scrubbing Timeline */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className="text-[11px] sm:text-xs font-mono tabular-nums text-zinc-200 w-10 sm:w-11 shrink-0">
                    {formatTime(currentSeconds)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={totalSeconds}
                    value={Math.floor(currentSeconds)}
                    onChange={(e) => setCurrentSeconds(Number(e.target.value))}
                    aria-label="Thanh tiến độ video"
                    className="flex-1 min-w-0 h-1.5 accent-amber-500 cursor-pointer"
                  />
                  <span className="text-[11px] sm:text-xs font-mono tabular-nums text-zinc-400 w-10 sm:w-11 text-right shrink-0">
                    {formatTime(totalSeconds)}
                  </span>
                </div>

                {/* Action Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 sm:gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="p-1.5 sm:p-2 rounded-lg text-white hover:bg-white/15 transition-colors shrink-0 cursor-pointer"
                      aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentSeconds((s) => Math.max(0, s - 15))}
                      className="p-1.5 sm:p-2 rounded-lg text-zinc-200 hover:bg-white/15 transition-colors shrink-0 cursor-pointer"
                      aria-label="Tua lùi 15 giây"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentSeconds((s) => Math.min(totalSeconds, s + 15))}
                      className="p-1.5 sm:p-2 rounded-lg text-zinc-200 hover:bg-white/15 transition-colors shrink-0 cursor-pointer"
                      aria-label="Tua tới 15 giây"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      className="p-1.5 sm:p-2 rounded-lg text-zinc-200 hover:bg-white/15 transition-colors shrink-0 cursor-pointer"
                      aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <span className="hidden lg:inline text-xs text-zinc-400 tabular-nums ml-1 whitespace-nowrap">
                      {Math.round(progressPct)}% đã xem
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* Speed selector */}
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (SPEED_OPTIONS.indexOf(playbackSpeed) + 1) % SPEED_OPTIONS.length;
                        setPlaybackSpeed(SPEED_OPTIONS[nextIdx]);
                      }}
                      className="px-2 sm:px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-xs font-mono tabular-nums text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {playbackSpeed}x
                    </button>

                    {/* Quality selector */}
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (QUALITY_OPTIONS.indexOf(quality) + 1) % QUALITY_OPTIONS.length;
                        setQuality(QUALITY_OPTIONS[nextIdx]);
                      }}
                      className="px-2 sm:px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-xs font-mono text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {quality}
                    </button>

                    <button
                      type="button"
                      onClick={handleFullscreen}
                      className="p-1.5 sm:p-2 rounded-lg text-zinc-200 hover:bg-white/15 transition-colors shrink-0 cursor-pointer"
                      aria-label="Toàn màn hình"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Movie Info + Actions */}
          <div className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="min-w-0">
                <h1
                  className="text-xl sm:text-2xl lg:text-3xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {movie.title}
                </h1>
                <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 overflow-x-auto no-scrollbar whitespace-nowrap">
                  <span className="shrink-0">{movie.originalTitle}</span>
                  <span aria-hidden="true" className="shrink-0">·</span>
                  <span className="shrink-0">{movie.genres.join(' / ')}</span>
                  <span aria-hidden="true" className="shrink-0">·</span>
                  <span className="shrink-0">{movie.studio}</span>
                  <span aria-hidden="true" className="shrink-0">·</span>
                  <span className="tabular-nums shrink-0">{formatNumber(movie.views)} lượt xem</span>
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0 lg:overflow-visible lg:shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleLike(movie.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isLiked
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 shrink-0 ${isLiked ? 'fill-current' : ''}`} />
                  <span className="tabular-nums">{formatNumber(movie.likes + (isLiked ? 1 : 0))}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(movie.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isFav
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 shrink-0 ${isFav ? 'fill-current' : ''}`} />
                  {isFav ? 'Đã lưu' : 'Lưu phim'}
                </button>

                {prevEpisode && (
                  <button
                    type="button"
                    onClick={() => onSelectEpisode(prevEpisode.number)}
                    className="px-3 py-2 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Tập trước
                  </button>
                )}

                {nextEpisode && (
                  <button
                    type="button"
                    onClick={() => onSelectEpisode(nextEpisode.number)}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Tập tiếp ({nextEpisode.number})
                  </button>
                )}
              </div>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
              {movie.synopsis}
            </p>
          </div>
        </div>

        {/* 2. Episode Selector Panel (above Comments on Mobile/Tablet, sticky right column on Desktop) */}
        <aside
          aria-label="Danh sách tập phim"
          className="p-4 lg:p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 space-y-4 min-w-0"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
              Danh sách tập
            </h2>
            <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
              {movie.currentEpisode}/{movie.totalEpisodes}
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-7 lg:grid-cols-4 gap-2 max-h-[300px] lg:max-h-[380px] overflow-y-auto pr-1">
            {movie.episodes.map((ep) => {
              const active = ep.number === episodeNumber;
              return (
                <button
                  key={ep.number}
                  type="button"
                  onClick={() => onSelectEpisode(ep.number)}
                  title={ep.youtubeId ? `${ep.title} (YouTube)` : ep.title}
                  className={`py-2 px-1 rounded-lg text-xs font-mono tabular-nums font-medium transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                    active
                      ? 'bg-amber-500 text-zinc-950 font-semibold'
                      : ep.youtubeId
                        ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 border border-rose-500/25'
                        : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800'
                  }`}
                >
                  <span>{ep.number}</span>
                </button>
              );
            })}
          </div>

          <p className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Xem phim tự động cộng <span className="font-mono font-medium text-amber-600 dark:text-amber-400">+{user.spiritRoot === 'kim' ? 14 : 12} Tu vi</span> mỗi 5 giây và có cơ hội nhận thêm Linh thạch.
          </p>
        </aside>

        {/* 3. Community Comments (below Episode Selector on Mobile/Tablet, below Movie Info on Desktop) */}
        <section
          aria-label="Bình luận đạo hữu"
          className="space-y-4 min-w-0 lg:col-start-1 lg:row-start-2"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Bình luận đạo hữu
            </h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums whitespace-nowrap shrink-0">
              {comments.length} bình luận
            </span>
          </div>

          <form onSubmit={handleCommentSubmit} className="space-y-2.5">
            <textarea
              rows={2}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={`Chia sẻ cảm nhận với danh nghĩa ${user.name} (${currentRealm.name})...`}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#121216] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500 resize-none"
            />
            <div className="flex items-center justify-between gap-3 min-w-0">
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate min-w-0">
                {user.name} · {currentRealm.name} · {rootInfo.name}
              </p>
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold disabled:opacity-40 transition-opacity whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                Gửi bình luận
              </button>
            </div>
          </form>

          <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
            {comments.length === 0 ? (
              <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Chưa có bình luận nào cho bộ phim này. Hãy mở lời đầu tiên!
              </p>
            ) : (
              comments.map((comment) => {
                const inferredRealmIdx =
                  typeof comment.realmIndex === 'number'
                    ? comment.realmIndex
                    : Math.max(
                        0,
                        REALMS.findIndex((r) => r.name === comment.realmName)
                      );
                return (
                  <div key={comment.id} className="py-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                        <CultivatorName
                          name={comment.author}
                          realmIndex={inferredRealmIdx}
                          isAdmin={comment.isAdmin}
                          className="text-xs truncate"
                        />
                        <span aria-hidden="true" className="text-zinc-400 shrink-0">·</span>
                        <span className="text-zinc-700 dark:text-zinc-300 font-medium whitespace-nowrap shrink-0">
                          {comment.realmName}
                        </span>
                        <span aria-hidden="true" className="hidden sm:inline text-zinc-400 shrink-0">·</span>
                        <span className="hidden sm:inline text-zinc-500 dark:text-zinc-400 truncate">
                          {comment.spiritRoot}
                        </span>
                      </div>
                      <span className="text-zinc-400 whitespace-nowrap shrink-0">{comment.createdAt}</span>
                    </div>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
