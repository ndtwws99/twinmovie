import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { DayOfWeek, Movie } from '../types';
import { SCHEDULE_DAYS } from '../data/movies';
import { getTodayDayIndex } from '../data/cultivation';
import { PosterArtwork } from './PosterArtwork';

interface ScheduleViewProps {
  movies: Movie[];
  onSelectMovie: (movieId: string, episode?: number) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({ movies, onSelectMovie }) => {
  const todayDay = (getTodayDayIndex() + 1) as DayOfWeek;
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(todayDay);

  const dayMovies = movies
    .filter((m) => m.scheduleDay === selectedDay)
    .sort((a, b) => a.scheduleTime.localeCompare(b.scheduleTime));

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1
          className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Lịch chiếu trong tuần
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Theo dõi giờ phát sóng tập mới của các bộ hoạt hình 3D đang cập nhật.
        </p>
      </header>

      {/* Clean 7-day segmented selector */}
      <div
        role="tablist"
        aria-label="Chọn ngày trong tuần"
        className="grid grid-cols-7 gap-1 lg:gap-1.5 p-1 lg:p-1.5 rounded-xl bg-zinc-200/70 dark:bg-[#121216] border border-zinc-200 dark:border-zinc-800"
      >
        {SCHEDULE_DAYS.map((item) => {
          const active = selectedDay === item.day;
          const isToday = item.day === todayDay;
          const count = movies.filter((m) => m.scheduleDay === item.day).length;
          return (
            <button
              key={item.day}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setSelectedDay(item.day)}
              className={`py-2 lg:py-2.5 px-1 lg:px-2 rounded-lg text-center transition-colors min-w-0 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <span className="block text-xs lg:text-sm font-semibold whitespace-nowrap">
                <span className="lg:hidden">{item.short}</span>
                <span className="hidden lg:inline">{item.label}</span>
              </span>
              <span
                className={`block text-[10px] lg:text-[11px] font-mono tabular-nums whitespace-nowrap mt-0.5 ${
                  isToday
                    ? 'text-amber-600 dark:text-amber-400 font-semibold'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                <span className="lg:hidden">{isToday ? 'Nay' : count}</span>
                <span className="hidden lg:inline">
                  {isToday ? 'Hôm nay' : `${count} phim`}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Airing List */}
      {dayMovies.length === 0 ? (
        <div className="py-16 px-4 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Chưa có lịch ra tập mới vào ngày này
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Chọn các ngày khác trong tuần để xem danh sách phim đang phát sóng.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden">
          {dayMovies.map((movie) => (
            <div
              key={movie.id}
              className="p-3.5 sm:p-4 lg:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
            >
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-amber-600 dark:text-amber-400 w-11 sm:w-14 whitespace-nowrap shrink-0">
                  {movie.scheduleTime}
                </span>

                <div className="w-12 h-16 sm:w-14 sm:h-20 rounded-lg overflow-hidden bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shrink-0">
                  <PosterArtwork movie={movie} />
                </div>

                <div className="min-w-0 space-y-1 flex-1">
                  <h2 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {movie.title}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                    {movie.genres.join(' · ')} · {movie.studio}
                  </p>
                  <p className="text-xs font-mono tabular-nums text-zinc-600 dark:text-zinc-300 truncate">
                    Tập mới nhất: Tập {movie.currentEpisode}/{movie.totalEpisodes}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectMovie(movie.id, movie.currentEpisode)}
                className="inline-flex items-center justify-center gap-2 w-full lg:w-auto px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                Xem tập {movie.currentEpisode}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
