import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  Crown,
  ExternalLink,
  Film,
  Lock,
  Play,
  Plus,
  Search,
  Shield,
  Trash2,
  UserPlus,
  Youtube,
} from 'lucide-react';
import { DayOfWeek, EpisodeItem, Genre, LeaderboardEntry, Movie } from '../types';
import { SCHEDULE_DAYS } from '../data/movies';
import { REALMS, formatNumber, getRealmByIndex } from '../data/cultivation';
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
} from '../lib/youtube';
import { AuthAccountInfo } from './TopBar';
import { PosterArtwork } from './PosterArtwork';
import { CultivatorAvatar, CultivatorName, getVipSpec } from './CultivatorName';

interface AdminStudioViewProps {
  account: AuthAccountInfo | null;
  isAdmin: boolean;
  movies: Movie[];
  managedAccounts: LeaderboardEntry[];
  cloudError: string | null;
  onOpenAuth: () => void;
  onPublishEpisode: (movieId: string, episode: EpisodeItem) => void;
  onPublishNewMovie: (movie: Movie) => void;
  onDeleteMovie: (movieId: string) => void;
  onDeleteEpisode: (movieId: string, episodeNumber: number) => void;
  onWatchMovie: (movieId: string, episodeNumber: number) => void;
  onChangeAccountRealm: (accountId: string, nextRealmIndex: number) => void;
  onToggleAccountAdmin: (accountId: string) => void;
  onAddManagedAccount: (name: string, email: string, realmIndex: number) => void;
}

const ALL_GENRES: Genre[] = [
  'Tu tiên',
  'Huyền huyễn',
  'Kiếm hiệp',
  'Xuyên không',
  'Dị năng',
  'Mạt thế',
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export const AdminStudioView: React.FC<AdminStudioViewProps> = ({
  account,
  isAdmin,
  movies,
  managedAccounts,
  cloudError,
  onOpenAuth,
  onPublishEpisode,
  onPublishNewMovie,
  onDeleteMovie,
  onDeleteEpisode,
  onWatchMovie,
  onChangeAccountRealm,
  onToggleAccountAdmin,
  onAddManagedAccount,
}) => {
  const [studioTab, setStudioTab] = useState<'episode' | 'new-movie' | 'accounts'>(() =>
    movies.length === 0 ? 'new-movie' : 'episode'
  );

  // Searchable Movie Combobox state
  const [targetMovieId, setTargetMovieId] = useState<string>(movies[0]?.id ?? '');
  const [moviePickerOpen, setMoviePickerOpen] = useState(false);
  const [movieSearch, setMovieSearch] = useState('');
  const pickerRef = useRef<HTMLDivElement>(null);

  const selectedTargetMovie = useMemo(
    () => movies.find((m) => m.id === targetMovieId) ?? movies[0],
    [movies, targetMovieId]
  );

  useEffect(() => {
    if (movies.length > 0 && !movies.some((m) => m.id === targetMovieId)) {
      setTargetMovieId(movies[0].id);
      setEpNumber(String(movies[0].currentEpisode + 1));
    }
  }, [movies, targetMovieId]);

  const filteredPickerMovies = useMemo(() => {
    const q = normalizeText(movieSearch.trim());
    if (!q) return movies;
    return movies.filter((m) => {
      const hay = normalizeText(`${m.title} ${m.originalTitle} ${m.genres.join(' ')}`);
      return hay.includes(q);
    });
  }, [movies, movieSearch]);

  useEffect(() => {
    if (!moviePickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setMoviePickerOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoviePickerOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [moviePickerOpen]);

  // Form state: Add YouTube episode to existing movie
  const [epYoutubeUrl, setEpYoutubeUrl] = useState('');
  const [epNumber, setEpNumber] = useState<string>(() =>
    String((movies[0]?.currentEpisode ?? 0) + 1)
  );
  const [epTitle, setEpTitle] = useState('');
  const [epDuration, setEpDuration] = useState('22');

  // Form state: Create new movie with YouTube link
  const [newTitle, setNewTitle] = useState('');
  const [newOriginalTitle, setNewOriginalTitle] = useState('');
  const [newSynopsis, setNewSynopsis] = useState('');
  const [newGenres, setNewGenres] = useState<Genre[]>(['Tu tiên']);
  const [newStudio, setNewStudio] = useState('Tiên Ảnh Studio');
  const [newTotalEpisodes, setNewTotalEpisodes] = useState('24');
  const [newScheduleDay, setNewScheduleDay] = useState<DayOfWeek>(6);
  const [newScheduleTime, setNewScheduleTime] = useState('19:00');
  const [newPosterUrl, setNewPosterUrl] = useState('');
  const [newFirstEpNumber, setNewFirstEpNumber] = useState('1');
  const [newFirstEpTitle, setNewFirstEpTitle] = useState('Tập 1: Khởi đầu hành trình');
  const [newYoutubeUrl, setNewYoutubeUrl] = useState('');

  // Form state: Account management
  const [accountQuery, setAccountQuery] = useState('');
  const [newAccName, setNewAccName] = useState('');
  const [newAccEmail, setNewAccEmail] = useState('');
  const [newAccRealm, setNewAccRealm] = useState<number>(0);

  const [formError, setFormError] = useState<string | null>(null);

  const parsedEpVideoId = useMemo(() => extractYouTubeId(epYoutubeUrl), [epYoutubeUrl]);
  const parsedNewVideoId = useMemo(() => extractYouTubeId(newYoutubeUrl), [newYoutubeUrl]);

  // Auto-fill video title from YouTube oEmbed when admin pastes a valid link and title is empty
  useEffect(() => {
    if (!parsedNewVideoId) return;
    let cancelled = false;
    fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${parsedNewVideoId}`
      )}&format=json`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { title?: string } | null) => {
        if (cancelled || !data?.title) return;
        setNewTitle((prev) => (prev.trim() ? prev : data.title ?? prev));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [parsedNewVideoId]);

  useEffect(() => {
    if (!parsedEpVideoId) return;
    let cancelled = false;
    fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${parsedEpVideoId}`
      )}&format=json`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { title?: string } | null) => {
        if (cancelled || !data?.title) return;
        setEpTitle((prev) => (prev.trim() ? prev : data.title ?? prev));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [parsedEpVideoId]);

  const youtubeEpisodesList = useMemo(() => {
    const items: { movie: Movie; episode: EpisodeItem }[] = [];
    for (const movie of movies) {
      for (const ep of movie.episodes) {
        if (ep.youtubeId) {
          items.push({ movie, episode: ep });
        }
      }
    }
    return items;
  }, [movies]);

  const filteredAccounts = useMemo(() => {
    const q = normalizeText(accountQuery.trim());
    const sorted = [...managedAccounts].sort((a, b) => {
      if (Boolean(b.isAdmin) !== Boolean(a.isAdmin)) return b.isAdmin ? 1 : -1;
      if (b.realmIndex !== a.realmIndex) return b.realmIndex - a.realmIndex;
      return b.xp - a.xp;
    });
    if (!q) return sorted;
    return sorted.filter((acc) => {
      const hay = normalizeText(`${acc.name} ${acc.email ?? ''} ${getRealmByIndex(acc.realmIndex).name}`);
      return hay.includes(q);
    });
  }, [managedAccounts, accountQuery]);

  if (!isAdmin) {
    return (
      <section className="max-w-lg mx-auto py-16 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-xl bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400">
          <Lock className="w-5 h-5" />
        </div>
        <h1
          className="text-2xl font-bold text-zinc-900 dark:text-zinc-100"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Khu vực quản trị Thiên Đạo
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {account
            ? `Tài khoản hiện tại (${account.email ?? 'chưa rõ'}) chưa có quyền quản trị. Vui lòng đăng nhập bằng tài khoản quản trị ndtwws99@gmail.com.`
            : 'Chỉ tài khoản quản trị viên (ndtwws99@gmail.com) mới có quyền đăng video YouTube và nâng hạ cấp tài khoản.'}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {account ? 'Đổi tài khoản quản trị' : 'Đăng nhập tài khoản quản trị'}
          </button>
        </div>
      </section>
    );
  }

  const handleSelectTargetMovie = (movie: Movie) => {
    setTargetMovieId(movie.id);
    setEpNumber(String(movie.currentEpisode + 1));
    setMoviePickerOpen(false);
    setMovieSearch('');
    setFormError(null);
  };

  const handleToggleGenre = (genre: Genre) => {
    setNewGenres((prev) => {
      if (prev.includes(genre)) {
        return prev.length > 1 ? prev.filter((g) => g !== genre) : prev;
      }
      return [...prev, genre];
    });
  };

  const handleSubmitEpisode = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedTargetMovie) {
      setFormError('Vui lòng chọn bộ phim cần đăng tập.');
      return;
    }

    const ytId = extractYouTubeId(epYoutubeUrl);
    if (!ytId) {
      setFormError('Link YouTube không hợp lệ. Vui lòng dán link youtube.com hoặc youtu.be.');
      return;
    }

    const num = Math.max(1, parseInt(epNumber, 10) || selectedTargetMovie.currentEpisode + 1);
    const dur = Math.max(1, parseInt(epDuration, 10) || selectedTargetMovie.episodeDurationMin);
    const cleanTitle = epTitle.trim() || `Tập ${num}`;

    onPublishEpisode(selectedTargetMovie.id, {
      number: num,
      title: cleanTitle,
      durationMin: dur,
      releasedAt: 'Vừa đăng (YouTube)',
      youtubeId: ytId,
      youtubeUrl: epYoutubeUrl.trim(),
    });

    setEpYoutubeUrl('');
    setEpTitle('');
    setEpNumber(String(num + 1));
  };

  const handleSubmitNewMovie = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanTitle = newTitle.trim();
    if (!cleanTitle) {
      setFormError('Vui lòng nhập tên bộ phim.');
      return;
    }

    const ytId = extractYouTubeId(newYoutubeUrl);
    if (!ytId) {
      setFormError('Vui lòng nhập link YouTube hợp lệ cho tập phim đầu tiên.');
      return;
    }

    const firstNum = Math.max(1, parseInt(newFirstEpNumber, 10) || 1);
    const totalEps = Math.max(firstNum, parseInt(newTotalEpisodes, 10) || 24);
    const slug = `${normalizeText(cleanTitle)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString(36).slice(-4)}`;

    const resolvedPoster = newPosterUrl.trim() || getYouTubeThumbnailUrl(ytId);

    const movie: Movie = {
      id: slug,
      title: cleanTitle,
      originalTitle: newOriginalTitle.trim() || cleanTitle,
      subtitle: newSynopsis.trim().slice(0, 90) || 'Phim hoạt hình tu tiên nguồn YouTube',
      synopsis:
        newSynopsis.trim() ||
        'Bộ hoạt hình tu tiên mới được quản trị viên đăng tải trực tiếp từ nguồn YouTube.',
      genres: newGenres,
      year: new Date().getFullYear(),
      studio: newStudio.trim() || 'Tiên Ảnh Studio',
      status: firstNum >= totalEps ? 'Hoàn thành' : 'Đang phát sóng',
      currentEpisode: firstNum,
      totalEpisodes: totalEps,
      episodeDurationMin: 22,
      likes: 1,
      views: 1,
      updatedAt: new Date().toISOString(),
      scheduleDay: newScheduleDay,
      scheduleTime: newScheduleTime,
      posterUrl: resolvedPoster,
      heroUrl: resolvedPoster,
      isCustom: true,
      motif: {
        from: '#1e1b18',
        via: '#2c251d',
        to: '#121216',
        accent: '#F59E0B',
        symbol: 'sword',
      },
      episodes: [
        {
          number: firstNum,
          title: newFirstEpTitle.trim() || `Tập ${firstNum}`,
          durationMin: 22,
          releasedAt: 'Vừa đăng (YouTube)',
          youtubeId: ytId,
          youtubeUrl: newYoutubeUrl.trim(),
        },
      ],
    };

    onPublishNewMovie(movie);

    setNewTitle('');
    setNewOriginalTitle('');
    setNewSynopsis('');
    setNewPosterUrl('');
    setNewYoutubeUrl('');
    setNewFirstEpNumber('1');
    setNewFirstEpTitle('Tập 1: Khởi đầu hành trình');
  };

  const handleCreateManagedAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newAccName.trim();
    const email = newAccEmail.trim().toLowerCase();
    if (!name && !email) return;
    onAddManagedAccount(name || email.split('@')[0], email, newAccRealm);
    setNewAccName('');
    setNewAccEmail('');
    setNewAccRealm(0);
  };

  const activePreviewId = studioTab === 'episode' ? parsedEpVideoId : parsedNewVideoId;

  return (
    <div className="space-y-8">
      {/* Studio Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="space-y-1 min-w-0">
          <div className="text-xs font-medium flex items-center gap-1.5 min-w-0">
            <CultivatorName name="Thiên Đạo Quản Trị" realmIndex={9} isAdmin className="shrink-0" />
            <span className="text-zinc-400 shrink-0">·</span>
            <span className="text-zinc-500 dark:text-zinc-400 truncate">{account?.email}</span>
          </div>
          <h1
            className="text-xl sm:text-2xl lg:text-3xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Trung tâm quản trị & Đăng phim
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Đăng tập phim từ YouTube, tạo bộ phim mới và nâng hạ cảnh giới đạo hữu.
          </p>
        </div>

        {/* Studio Tab Switcher */}
        <div
          role="tablist"
          aria-label="Chức năng quản trị"
          className="grid grid-cols-3 lg:inline-flex items-center p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full lg:w-auto shrink-0"
        >
          {(
            [
              { id: 'new-movie', label: 'Tạo bộ phim mới', shortLabel: 'Tạo phim' },
              { id: 'episode', label: 'Thêm tập YouTube', shortLabel: 'Thêm tập' },
              { id: 'accounts', label: 'Nâng hạ tài khoản', shortLabel: 'Tài khoản' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={studioTab === t.id}
              onClick={() => {
                setStudioTab(t.id);
                setFormError(null);
              }}
              className={`px-2 sm:px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                studioTab === t.id
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <span className="sm:hidden">{t.shortLabel}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>
      </header>

      {cloudError && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
          Phim bạn đăng hiện đang lưu trực tiếp trên trình duyệt này. Để mọi người trên các thiết bị khác cùng xem được, hãy bật <strong>Cloud Firestore</strong> trong Firebase Console (project <span className="font-mono">twinmovie-1999</span>) và cho phép quyền đọc/ghi ở mục Rules.
        </div>
      )}

      {/* TAB 3: ACCOUNT LEVEL UP / DOWN MANAGEMENT */}
      {studioTab === 'accounts' ? (
        <div className="space-y-6">
          {/* Quick Search + Add Account Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
            {/* Account List with Up/Down Controls */}
            <section className="rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden min-w-0">
              <div className="p-4 lg:p-5 border-b border-zinc-200/80 dark:border-zinc-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    Danh sách tài khoản đạo hữu
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Nâng hoặc hạ cảnh giới ngay lập tức — hiệu ứng phát sáng VIP cập nhật theo cấp.
                  </p>
                </div>

                <label className="relative w-full lg:w-60 shrink-0">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={accountQuery}
                    onChange={(e) => setAccountQuery(e.target.value)}
                    placeholder="Tìm tên hoặc email..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                  />
                </label>
              </div>

              <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
                {filteredAccounts.map((acc) => {
                  const realm = getRealmByIndex(acc.realmIndex);
                  const vip = getVipSpec(acc.realmIndex);
                  const isRootAdmin = acc.email?.toLowerCase() === 'ndtwws99@gmail.com';
                  return (
                    <div
                      key={acc.id}
                      className="p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CultivatorAvatar
                          name={acc.name}
                          realmIndex={acc.realmIndex}
                          isAdmin={acc.isAdmin}
                          size="md"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <CultivatorName
                              name={acc.name}
                              realmIndex={acc.realmIndex}
                              isAdmin={acc.isAdmin}
                              className="text-sm truncate"
                            />
                            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
                              {acc.isAdmin ? 'ADMIN MAX' : vip.tierLabel}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                            {realm.name} · {formatNumber(acc.xp)} tu vi
                            {acc.email ? ` · ${acc.email}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] lg:flex items-center gap-1.5 sm:gap-2 w-full lg:w-auto shrink-0">
                        {/* Demote -1 */}
                        <button
                          type="button"
                          disabled={isRootAdmin || acc.realmIndex <= 0}
                          onClick={() => onChangeAccountRealm(acc.id, acc.realmIndex - 1)}
                          title="Hạ 1 cảnh giới"
                          className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-35 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-3.5 h-3.5 shrink-0" />
                          Hạ
                        </button>

                        {/* Direct Realm Selector */}
                        <select
                          aria-label={`Chọn cảnh giới cho ${acc.name}`}
                          disabled={isRootAdmin}
                          value={acc.realmIndex}
                          onChange={(e) => onChangeAccountRealm(acc.id, Number(e.target.value))}
                          className="min-w-0 w-full lg:w-auto px-2 sm:px-2.5 py-1.5 rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-amber-500 disabled:opacity-50 truncate cursor-pointer"
                        >
                          {REALMS.map((r) => (
                            <option key={r.index} value={r.index}>
                              Cấp {r.index + 1}: {r.name}
                            </option>
                          ))}
                        </select>

                        {/* Promote +1 */}
                        <button
                          type="button"
                          disabled={isRootAdmin || acc.realmIndex >= REALMS.length - 1}
                          onClick={() => onChangeAccountRealm(acc.id, acc.realmIndex + 1)}
                          title="Nâng 1 cảnh giới"
                          className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-35 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-3.5 h-3.5 shrink-0" />
                          Nâng
                        </button>

                        {/* Toggle Admin Role */}
                        <button
                          type="button"
                          disabled={isRootAdmin}
                          onClick={() => onToggleAccountAdmin(acc.id)}
                          title={isRootAdmin ? 'Quản trị tối cao' : acc.isAdmin ? 'Gỡ quyền Admin' : 'Cấp quyền Admin'}
                          className={`inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                            acc.isAdmin
                              ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                              : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                          }`}
                        >
                          {acc.isAdmin ? (
                            <Crown className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <Shield className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span className="lg:hidden">
                            {isRootAdmin ? 'Max' : acc.isAdmin ? 'Admin' : '+Admin'}
                          </span>
                          <span className="hidden lg:inline">
                            {isRootAdmin ? 'Tối cao' : acc.isAdmin ? 'Admin' : 'Cấp Admin'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Right Panel: Add/Pre-rank an Account by Email + VIP Preview Guide */}
            <aside className="space-y-6">
              <section className="p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-amber-500" />
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Thêm / Chỉ định cấp theo email
                  </h2>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Nhập email người dùng để chỉ định sẵn cảnh giới VIP khi họ đăng nhập.
                </p>

                <form onSubmit={handleCreateManagedAccount} className="space-y-3">
                  <input
                    type="text"
                    value={newAccName}
                    onChange={(e) => setNewAccName(e.target.value)}
                    placeholder="Đạo hiệu (tên hiển thị)"
                    className="w-full px-3 py-2 text-xs rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                  />
                  <input
                    type="email"
                    required
                    value={newAccEmail}
                    onChange={(e) => setNewAccEmail(e.target.value)}
                    placeholder="email@gmail.com"
                    className="w-full px-3 py-2 text-xs rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                  />
                  <select
                    value={newAccRealm}
                    onChange={(e) => setNewAccRealm(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  >
                    {REALMS.map((r) => (
                      <option key={r.index} value={r.index}>
                        Cấp {r.index + 1}: {r.name} ({getVipSpec(r.index).tierLabel})
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="w-full py-2 px-4 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold cursor-pointer"
                  >
                    Lưu chỉ định cấp bậc
                  </button>
                </form>
              </section>

              {/* VIP Aura Scale Reference */}
              <section className="p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Hiệu ứng phát sáng VIP theo cấp
                </h2>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between py-1 border-b border-zinc-200/70 dark:border-zinc-800/70">
                    <CultivatorName name="ndtwws99@gmail.com" realmIndex={9} isAdmin />
                    <span className="font-mono text-[11px] text-amber-500">Đặc biệt</span>
                  </div>
                  {[9, 7, 5, 3, 1, 0].map((idx) => (
                    <div key={idx} className="flex items-center justify-between py-0.5">
                      <CultivatorName name={REALMS[idx].name} realmIndex={idx} />
                      <span className="font-mono text-[11px] text-zinc-400">
                        {getVipSpec(idx).tierLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        </div>
      ) : (
        <>
          {/* Main 2-Column Publisher + Live YouTube Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6 lg:gap-8 items-start">
            {/* Left: Form */}
            <section className="p-4 sm:p-5 lg:p-6 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-5 min-w-0">
              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-600 dark:text-rose-400"
                >
                  {formError}
                </div>
              )}

              {studioTab === 'episode' ? (
                movies.length === 0 ? (
                  <div className="py-10 px-4 text-center space-y-3">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Chưa có bộ phim nào để thêm tập
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Hãy tạo bộ phim đầu tiên trước, sau đó bạn có thể thêm các tập tiếp theo tại đây.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStudioTab('new-movie')}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Film className="w-3.5 h-3.5 shrink-0" />
                      Tạo bộ phim mới ngay
                    </button>
                  </div>
                ) : (
                <form onSubmit={handleSubmitEpisode} className="space-y-4">
                  {/* Quick Searchable Movie Picker Combobox */}
                  <div className="space-y-1.5" ref={pickerRef}>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Chọn bộ phim (tìm kiếm nhanh)
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setMoviePickerOpen((o) => !o)}
                        aria-expanded={moviePickerOpen}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/70 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                      >
                        {selectedTargetMovie ? (
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-10 rounded overflow-hidden bg-zinc-900 shrink-0">
                              <PosterArtwork movie={selectedTargetMovie} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                {selectedTargetMovie.title}
                              </p>
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums truncate">
                                Tập {selectedTargetMovie.currentEpisode}/{selectedTargetMovie.totalEpisodes} · {selectedTargetMovie.genres[0]}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-zinc-400">Chọn một bộ phim...</span>
                        )}
                        <ChevronDown
                          className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                            moviePickerOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {moviePickerOpen && (
                        <div className="absolute left-0 right-0 mt-1.5 z-30 rounded-xl bg-white dark:bg-[#16161b] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
                          <div className="p-2.5 border-b border-zinc-200/80 dark:border-zinc-800/80">
                            <div className="relative">
                              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="search"
                                autoFocus
                                value={movieSearch}
                                onChange={(e) => setMovieSearch(e.target.value)}
                                placeholder="Gõ tên phim (không cần dấu)..."
                                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                              />
                            </div>
                          </div>

                          <div className="max-h-64 overflow-y-auto divide-y divide-zinc-200/60 dark:divide-zinc-800/60">
                            {filteredPickerMovies.length === 0 ? (
                              <p className="p-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
                                Không tìm thấy phim khớp với "{movieSearch}".
                              </p>
                            ) : (
                              filteredPickerMovies.map((m) => {
                                const active = m.id === selectedTargetMovie?.id;
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => handleSelectTargetMovie(m)}
                                    className={`w-full px-3 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                      active
                                        ? 'bg-amber-500/10'
                                        : 'hover:bg-zinc-100/80 dark:hover:bg-zinc-800/70'
                                    }`}
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div className="w-7 h-9 rounded overflow-hidden bg-zinc-900 shrink-0">
                                        <PosterArtwork movie={m} />
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                          {m.title}
                                        </p>
                                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                                          Tập {m.currentEpisode}/{m.totalEpisodes} · {m.genres.join(', ')}
                                        </p>
                                      </div>
                                    </div>
                                    {active && <Check className="w-4 h-4 text-amber-500 shrink-0" />}
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="ep-yt" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Link video YouTube
                    </label>
                    <div className="relative">
                      <Youtube className="w-4 h-4 text-rose-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="ep-yt"
                        type="text"
                        required
                        value={epYoutubeUrl}
                        onChange={(e) => setEpYoutubeUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=... hoặc https://youtu.be/..."
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    {epYoutubeUrl.trim() && (
                      <p className={`text-xs ${parsedEpVideoId ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                        {parsedEpVideoId
                          ? `Đã nhận diện mã YouTube: ${parsedEpVideoId}`
                          : 'Chưa nhận diện được mã video YouTube từ đường dẫn này.'}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="ep-num" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Số tập
                      </label>
                      <input
                        id="ep-num"
                        type="number"
                        min={1}
                        required
                        value={epNumber}
                        onChange={(e) => setEpNumber(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label htmlFor="ep-title" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Tiêu đề tập (tùy chọn)
                      </label>
                      <input
                        id="ep-title"
                        type="text"
                        value={epTitle}
                        onChange={(e) => setEpTitle(e.target.value)}
                        placeholder={`Ví dụ: Tập ${epNumber || 1}: Đột phá Kim Đan`}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="w-full sm:w-44 space-y-1.5">
                    <label htmlFor="ep-dur" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Thời lượng (phút)
                    </label>
                    <input
                      id="ep-dur"
                      type="number"
                      min={1}
                      max={240}
                      value={epDuration}
                      onChange={(e) => setEpDuration(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 w-full lg:w-auto px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      Đăng tập YouTube
                    </button>
                  </div>
                </form>
                )
              ) : (
                <form onSubmit={handleSubmitNewMovie} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="mv-title" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Tên bộ phim
                      </label>
                      <input
                        id="mv-title"
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Ví dụ: Nhất Niệm Vĩnh Hằng"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="mv-orig" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Tên gốc / phụ đề (tùy chọn)
                      </label>
                      <input
                        id="mv-orig"
                        type="text"
                        value={newOriginalTitle}
                        onChange={(e) => setNewOriginalTitle(e.target.value)}
                        placeholder="Yi Nian Yong Heng"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="mv-yt" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Link video YouTube (tập mở đầu)
                    </label>
                    <div className="relative">
                      <Youtube className="w-4 h-4 text-rose-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="mv-yt"
                        type="text"
                        required
                        value={newYoutubeUrl}
                        onChange={(e) => setNewYoutubeUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=... hoặc https://youtu.be/..."
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    {newYoutubeUrl.trim() && (
                      <p className={`text-xs ${parsedNewVideoId ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                        {parsedNewVideoId
                          ? `Đã nhận diện mã YouTube: ${parsedNewVideoId}`
                          : 'Chưa nhận diện được mã video YouTube từ đường dẫn này.'}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="mv-ep1" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Số tập đầu
                      </label>
                      <input
                        id="mv-ep1"
                        type="number"
                        min={1}
                        value={newFirstEpNumber}
                        onChange={(e) => setNewFirstEpNumber(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <label htmlFor="mv-ep1-title" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Tiêu đề tập
                      </label>
                      <input
                        id="mv-ep1-title"
                        type="text"
                        value={newFirstEpTitle}
                        onChange={(e) => setNewFirstEpTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Genres */}
                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Thể loại
                    </span>
                    <div className="flex items-center flex-wrap gap-1.5">
                      {ALL_GENRES.map((genre) => {
                        const selected = newGenres.includes(genre);
                        return (
                          <button
                            key={genre}
                            type="button"
                            onClick={() => handleToggleGenre(genre)}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                              selected
                                ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                                : 'bg-stone-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800'
                            }`}
                          >
                            {genre}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="mv-total" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Tổng số tập
                      </label>
                      <input
                        id="mv-total"
                        type="number"
                        min={1}
                        value={newTotalEpisodes}
                        onChange={(e) => setNewTotalEpisodes(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="mv-day" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Lịch chiếu
                      </label>
                      <select
                        id="mv-day"
                        value={newScheduleDay}
                        onChange={(e) => setNewScheduleDay(Number(e.target.value) as DayOfWeek)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                      >
                        {SCHEDULE_DAYS.map((d) => (
                          <option key={d.day} value={d.day}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="mv-time" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Giờ chiếu
                      </label>
                      <input
                        id="mv-time"
                        type="time"
                        value={newScheduleTime}
                        onChange={(e) => setNewScheduleTime(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="mv-studio" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Hãng sản xuất / Kênh
                      </label>
                      <input
                        id="mv-studio"
                        type="text"
                        value={newStudio}
                        onChange={(e) => setNewStudio(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="mv-poster" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Link ảnh bìa (bỏ trống sẽ lấy từ YouTube)
                      </label>
                      <input
                        id="mv-poster"
                        type="url"
                        value={newPosterUrl}
                        onChange={(e) => setNewPosterUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="mv-synopsis" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Mô tả nội dung
                    </label>
                    <textarea
                      id="mv-synopsis"
                      rows={3}
                      value={newSynopsis}
                      onChange={(e) => setNewSynopsis(e.target.value)}
                      placeholder="Tóm tắt cốt truyện chính của bộ phim..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500 resize-none"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 w-full lg:w-auto px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Film className="w-4 h-4 shrink-0" />
                      Đăng bộ phim mới
                    </button>
                  </div>
                </form>
              )}
            </section>

            {/* Right: Live YouTube Embed Preview */}
            <aside className="p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-4 lg:sticky lg:top-24">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Xem trước nguồn YouTube
                </h2>
                {activePreviewId && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Hợp lệ
                  </span>
                )}
              </div>

              {activePreviewId ? (
                <div className="space-y-3">
                  <div className="aspect-video rounded-lg overflow-hidden bg-black border border-zinc-800">
                    <iframe
                      src={getYouTubeEmbedUrl(activePreviewId)}
                      title="Xem trước video YouTube"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-mono">ID: {activePreviewId}</span>
                    <a
                      href={`https://www.youtube.com/watch?v=${activePreviewId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 hover:underline"
                    >
                      Mở trên YouTube
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="aspect-video rounded-lg border border-dashed border-zinc-300 dark:border-zinc-800 flex flex-col items-center justify-center p-6 text-center space-y-2">
                  <Youtube className="w-7 h-7 text-zinc-400" />
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Dán đường dẫn YouTube vào ô bên trái để kiểm tra khả năng phát nhúng trước khi đăng.
                  </p>
                </div>
              )}

              <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80 text-xs text-zinc-500 dark:text-zinc-400 space-y-1">
                <p className="font-medium text-zinc-700 dark:text-zinc-300">Định dạng link hỗ trợ</p>
                <p className="font-mono text-[11px] opacity-80">youtube.com/watch?v=...</p>
                <p className="font-mono text-[11px] opacity-80">youtu.be/...</p>
                <p className="font-mono text-[11px] opacity-80">youtube.com/shorts/...</p>
              </div>
            </aside>
          </div>

          {/* Published YouTube Videos Management Table */}
          <section className="p-4 sm:p-5 lg:p-6 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Video YouTube đã đăng
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Các tập phim gắn nguồn YouTube sẽ phát trực tiếp bằng trình phát YouTube trong trang xem phim.
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
                {youtubeEpisodesList.length} video
              </span>
            </div>

            {youtubeEpisodesList.length === 0 ? (
              <div className="py-10 px-4 text-center rounded-lg border border-dashed border-zinc-300 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                Chưa có video YouTube nào được đăng. Hãy dán link YouTube ở biểu mẫu phía trên để đăng tập đầu tiên.
              </div>
            ) : (
              <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
                {youtubeEpisodesList.map(({ movie, episode }) => (
                  <div
                    key={`${movie.id}-${episode.number}`}
                    className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-16 h-10 rounded-md overflow-hidden bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shrink-0">
                        {episode.youtubeId ? (
                          <img
                            src={getYouTubeThumbnailUrl(episode.youtubeId)}
                            alt={episode.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <PosterArtwork movie={movie} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                          {movie.title} · Tập {episode.number}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                          {episode.title} · ID: <span className="font-mono">{episode.youtubeId}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onWatchMovie(movie.id, episode.number)}
                        className="inline-flex items-center justify-center gap-1.5 flex-1 lg:flex-none px-3.5 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current shrink-0" />
                        Xem tập
                      </button>

                      {movie.isCustom && movie.episodes.length <= 1 ? (
                        <button
                          type="button"
                          onClick={() => onDeleteMovie(movie.id)}
                          aria-label={`Xóa phim ${movie.title}`}
                          className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onDeleteEpisode(movie.id, episode.number)}
                          aria-label={`Xóa tập ${episode.number}`}
                          className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
