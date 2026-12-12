import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronRight,
  Play,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  Genre,
  LeaderboardEntry,
  LibraryFilter,
  Movie,
  SortOption,
  UserCultivationState,
  ViewRoute,
} from '../types';
import {
  formatNumber,
  getBreakthroughCost,
  getNextRealm,
  getRealmByIndex,
  getSpiritRoot,
} from '../data/cultivation';
import { PosterArtwork } from './PosterArtwork';

interface HomeViewProps {
  movies: Movie[];
  user: UserCultivationState;
  leaderboardTop: LeaderboardEntry[];
  checkedInToday: boolean;
  onSelectMovie: (movieId: string, episode?: number) => void;
  onToggleFavorite: (movieId: string) => void;
  onCheckIn: () => void;
  onBreakthrough: () => void;
  onNavigate: (route: ViewRoute) => void;
}

const GENRE_FILTERS: ('Tất cả' | Genre)[] = [
  'Tất cả',
  'Tu tiên',
  'Huyền huyễn',
  'Kiếm hiệp',
  'Xuyên không',
  'Dị năng',
  'Mạt thế',
];

export const HomeView: React.FC<HomeViewProps> = ({
  movies,
  user,
  leaderboardTop,
  checkedInToday,
  onSelectMovie,
  onToggleFavorite,
  onCheckIn,
  onBreakthrough,
  onNavigate,
}) => {
  const [libraryFilter, setLibraryFilter] = useState<LibraryFilter>('all');
  const [selectedGenre, setSelectedGenre] = useState<'Tất cả' | Genre>('Tất cả');
  const [sortBy, setSortBy] = useState<SortOption>('new');
  const [query, setQuery] = useState('');

  const featuredMovie = movies[0];
  const isFeaturedFav = user.favorites.includes(featuredMovie.id);
  const featuredProgress = user.watchHistory[featuredMovie.id];

  const currentRealm = getRealmByIndex(user.realmIndex);
  const nextRealm = getNextRealm(user.realmIndex);
  const rootInfo = getSpiritRoot(user.spiritRoot);
  const breakthroughCost = getBreakthroughCost(user.realmIndex, user.spiritRoot);
  const progressRatio = nextRealm
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(((user.xp - currentRealm.minXp) / (nextRealm.minXp - currentRealm.minXp)) * 100)
        )
      )
    : 100;
  const canBreakthrough =
    Boolean(nextRealm) && user.xp >= (nextRealm?.minXp ?? Infinity) && user.spiritStones >= breakthroughCost;

  const filteredMovies = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return movies
      .filter((movie) => {
        if (libraryFilter === 'favorites' && !user.favorites.includes(movie.id)) {
          return false;
        }
        if (libraryFilter === 'watching' && !user.watchHistory[movie.id]) {
          return false;
        }
        if (selectedGenre !== 'Tất cả' && !movie.genres.includes(selectedGenre)) {
          return false;
        }
        if (normalized) {
          const hay = `${movie.title} ${movie.originalTitle} ${movie.genres.join(' ')}`.toLowerCase();
          if (!hay.includes(normalized)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'likes') return b.likes - a.likes;
        if (sortBy === 'long') return b.currentEpisode - a.currentEpisode;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [movies, libraryFilter, selectedGenre, sortBy, query, user.favorites, user.watchHistory]);

  return (
    <div className="space-y-8">
      {/* Focal Cinema Hero */}
      <section aria-label="Phim nổi bật" className="relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-950">
        <div className="relative aspect-[16/9] sm:aspect-[21/9] max-h-[430px] w-full">
          <PosterArtwork movie={featuredMovie} variant="hero" className="w-full h-full object-cover" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/48 to-black/15"
          />
          <div
            aria-hidden="true"
            className="hidden sm:block absolute inset-0 bg-gradient-to-r from-black/82 via-black/35 to-transparent"
          />

          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10 flex flex-col justify-end max-w-2xl">
            <div className="flex items-center flex-wrap gap-2 text-xs text-zinc-300 mb-2.5">
              <span className="text-amber-400 font-medium">{featuredMovie.status}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Tập {featuredMovie.currentEpisode}/{featuredMovie.totalEpisodes}
              </span>
              <span aria-hidden="true">·</span>
              <span>{featuredMovie.genres.join(' / ')}</span>
              <span aria-hidden="true">·</span>
              <span>{featuredMovie.year}</span>
            </div>

            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.12] mb-3"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {featuredMovie.title}
            </h1>

            <p className="text-sm sm:text-[15px] text-zinc-200/90 leading-relaxed line-clamp-2 mb-6 max-w-xl">
              {featuredMovie.synopsis}
            </p>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() =>
                  onSelectMovie(
                    featuredMovie.id,
                    featuredProgress ? featuredProgress.episode : featuredMovie.currentEpisode
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Play className="w-4 h-4 fill-current" />
                {featuredProgress
                  ? `Xem tiếp tập ${featuredProgress.episode}`
                  : `Xem tập ${featuredMovie.currentEpisode}`}
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(featuredMovie.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/18 text-white text-sm font-medium backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <Bookmark className={`w-4 h-4 ${isFeaturedFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                {isFeaturedFav ? 'Đã lưu' : 'Lưu phim'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Content + Compact Cultivation Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8 items-start">
        {/* Left: Compact Filter Bar + Cinema Catalog Grid */}
        <section aria-label="Kho phim hoạt hình" className="min-w-0 space-y-5">
          {/* Unified Controls Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200/80 dark:border-zinc-800/80">
            {/* Segmented Library Filter */}
            <div
              role="tablist"
              aria-label="Thư viện phim"
              className="inline-flex items-center p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 self-start"
            >
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'watching', label: `Đang xem (${Object.keys(user.watchHistory).length})` },
                  { id: 'favorites', label: `Yêu thích (${user.favorites.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={libraryFilter === tab.id}
                  onClick={() => setLibraryFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    libraryFilter === tab.id
                      ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search + Sort */}
            <div className="flex items-center gap-2.5">
              <label className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm tên phim..."
                  aria-label="Tìm tên phim"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                />
              </label>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sắp xếp phim"
                className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="new">Mới cập nhật</option>
                <option value="likes">Nhiều tim nhất</option>
                <option value="long">Nhiều tập nhất</option>
              </select>
            </div>
          </div>

          {/* Clean Genre Filter Strip */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Lọc thể loại">
              {GENRE_FILTERS.map((genre) => {
                const active = selectedGenre === genre;
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(genre)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800/80 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>

            <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0">
              {filteredMovies.length} bộ phim
            </span>
          </div>

          {/* Movie Grid */}
          {filteredMovies.length === 0 ? (
            <div className="py-16 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Không tìm thấy bộ phim phù hợp
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
                Thử đổi bộ lọc thể loại hoặc xóa từ khóa tìm kiếm.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLibraryFilter('all');
                  setSelectedGenre('Tất cả');
                  setQuery('');
                }}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 cursor-pointer"
              >
                Hiển thị tất cả
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredMovies.map((movie) => {
                const watched = user.watchHistory[movie.id];
                const isFav = user.favorites.includes(movie.id);
                return (
                  <article key={movie.id} className="group flex flex-col">
                    <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 mb-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectMovie(movie.id, watched?.episode)}
                        aria-label={`Xem ${movie.title}`}
                        className="block w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      >
                        <PosterArtwork
                          movie={movie}
                          className="transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                        />
                        <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-[11px] font-medium text-zinc-100">
                          <span className="tabular-nums">
                            {movie.status === 'Hoàn thành'
                              ? `Trọn bộ ${movie.totalEpisodes} tập`
                              : `Tập ${movie.currentEpisode}/${movie.totalEpisodes}`}
                          </span>
                          <span className="tabular-nums text-zinc-300">{movie.episodeDurationMin}p</span>
                        </div>
                      </button>

                      {/* Quiet Favorite Action */}
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(movie.id)}
                        aria-label={isFav ? `Bỏ lưu ${movie.title}` : `Lưu ${movie.title}`}
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-lg bg-black/55 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>

                      {/* Watch Progress Hairline */}
                      {watched && (
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                          <div
                            className="h-full bg-amber-500"
                            style={{ width: `${Math.max(8, watched.percent)}%` }}
                          />
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectMovie(movie.id, watched?.episode)}
                      className="text-left group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors cursor-pointer"
                    >
                      <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                        {movie.title}
                      </h3>
                    </button>

                    <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 truncate">
                      <span>{movie.genres[0]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatNumber(movie.likes)} tim</span>
                      {watched && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-600 dark:text-amber-400 tabular-nums">
                            Đang tập {watched.episode}
                          </span>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Compact Cultivation & Top Cultivators Rail */}
        <aside aria-label="Tiến độ tu vi và xếp hạng" className="space-y-6 lg:sticky lg:top-24">
          {/* Compact Cultivation Snapshot */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="min-w-0">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Đạo hữu</p>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {user.name}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {currentRealm.name} · {rootInfo.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tu-vi')}
                className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Chi tiết
              </button>
            </div>

            {/* Tu vi progress bar */}
            <div className="space-y-1.5 mb-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500 dark:text-zinc-400">
                  {nextRealm ? `Tiến tới ${nextRealm.name}` : 'Cảnh giới tối thượng'}
                </span>
                <span className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                  {formatNumber(user.xp)}
                  {nextRealm ? ` / ${formatNumber(nextRealm.minXp)}` : ''}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-200"
                  style={{ width: `${progressRatio}%` }}
                />
              </div>
            </div>

            {/* Tabular metrics row */}
            <div className="grid grid-cols-2 gap-3 py-3 border-y border-zinc-200/70 dark:border-zinc-800/70 mb-4">
              <div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Linh thạch</p>
                <p className="text-sm font-semibold font-mono tabular-nums text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {formatNumber(user.spiritStones)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Chuỗi điểm danh</p>
                <p className="text-sm font-semibold font-mono tabular-nums text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {user.streakDays} ngày
                </p>
              </div>
            </div>

            {/* Single Contextual Action */}
            {canBreakthrough ? (
              <button
                type="button"
                onClick={onBreakthrough}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Đột phá {nextRealm?.name} ({breakthroughCost} linh thạch)
              </button>
            ) : !checkedInToday ? (
              <button
                type="button"
                onClick={onCheckIn}
                className="w-full py-2.5 px-4 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-950 text-xs font-semibold transition-colors cursor-pointer"
              >
                Điểm danh nhận tu vi hôm nay
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('tu-vi')}
                className="w-full py-2.5 px-4 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 text-zinc-700 dark:text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
              >
                Mở Động Phủ & Túi Đan Dược
              </button>
            )}
          </div>

          {/* Compact Top 5 Leaderboard */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Bảng Tu Vi
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('xep-hang')}
                className="inline-flex items-center gap-0.5 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
              >
                Tất cả
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <ol className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {leaderboardTop.slice(0, 5).map((entry, idx) => {
                const realm = getRealmByIndex(entry.realmIndex);
                return (
                  <li
                    key={entry.id}
                    className={`py-2.5 flex items-center justify-between gap-3 ${
                      entry.isCurrentUser ? 'text-amber-600 dark:text-amber-400' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-mono tabular-nums text-zinc-400 w-5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {entry.name}
                          {entry.isCurrentUser ? ' (Bạn)' : ''}
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                          {realm.name}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-zinc-700 dark:text-zinc-300 shrink-0">
                      {formatNumber(entry.xp)}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
};
