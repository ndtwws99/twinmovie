import { useCallback, useEffect, useMemo, useState } from 'react';
import { Moon, Sun, X } from 'lucide-react';
import {
  CommentItem,
  LeaderboardEntry,
  SpiritRootId,
  ToastNotice,
  UserCultivationState,
  ViewRoute,
} from './types';
import {
  COMMUNITY_RANKINGS,
  ELIXIRS,
  INITIAL_USER_STATE,
  formatNumber,
  getBreakthroughCost,
  getNextRealm,
  getRealmByIndex,
  getSpiritRoot,
  getTodayDayIndex,
  getTodayKey,
} from './data/cultivation';
import { INITIAL_COMMENTS, MOVIES } from './data/movies';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { WatchView } from './components/WatchView';
import { ScheduleView } from './components/ScheduleView';
import { CultivationView } from './components/CultivationView';
import { LeaderboardView } from './components/LeaderboardView';
import { SupportGuideView } from './components/SupportGuideView';

const STORAGE_USER_KEY = 'tien_anh_user_v1';
const STORAGE_COMMENTS_KEY = 'tien_anh_comments_v1';
const STORAGE_THEME_KEY = 'tien_anh_theme_v1';

function loadUserState(): UserCultivationState {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    if (!raw) return INITIAL_USER_STATE;
    const parsed = JSON.parse(raw) as Partial<UserCultivationState>;
    return { ...INITIAL_USER_STATE, ...parsed };
  } catch {
    return INITIAL_USER_STATE;
  }
}

function loadComments(): CommentItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_COMMENTS_KEY);
    if (!raw) return INITIAL_COMMENTS;
    const parsed = JSON.parse(raw) as CommentItem[];
    return Array.isArray(parsed) ? parsed : INITIAL_COMMENTS;
  } catch {
    return INITIAL_COMMENTS;
  }
}

export default function App() {
  const [route, setRoute] = useState<ViewRoute>('phim');
  const [selectedMovieId, setSelectedMovieId] = useState<string>(MOVIES[0].id);
  const [selectedEpisode, setSelectedEpisode] = useState<number>(MOVIES[0].currentEpisode);
  const [user, setUser] = useState<UserCultivationState>(loadUserState);
  const [comments, setComments] = useState<CommentItem[]>(loadComments);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Persist user cultivation state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  // Persist comments
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(comments));
    } catch {
      // Ignore storage errors
    }
  }, [comments]);

  const pushToast = useCallback((title: string, detail?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, detail }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const todayKey = getTodayKey();
  const checkedInToday = user.lastCheckInDate === todayKey;
  const currentRealm = getRealmByIndex(user.realmIndex);

  const handleNavigate = (nextRoute: ViewRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMovie = (movieId: string, episode?: number) => {
    const movie = MOVIES.find((m) => m.id === movieId);
    if (!movie) return;
    setSelectedMovieId(movieId);
    setSelectedEpisode(episode ?? movie.currentEpisode);
    setRoute('xem');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (movieId: string) => {
    const movie = MOVIES.find((m) => m.id === movieId);
    setUser((prev) => {
      const exists = prev.favorites.includes(movieId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== movieId)
        : [movieId, ...prev.favorites];
      return { ...prev, favorites };
    });
    if (movie) {
      const willRemove = user.favorites.includes(movieId);
      pushToast(willRemove ? `Đã bỏ lưu ${movie.title}` : `Đã lưu ${movie.title}`);
    }
  };

  const handleToggleLike = (movieId: string) => {
    setUser((prev) => {
      const exists = prev.likedMovies.includes(movieId);
      const likedMovies = exists
        ? prev.likedMovies.filter((id) => id !== movieId)
        : [movieId, ...prev.likedMovies];
      return { ...prev, likedMovies };
    });
  };

  const handleCheckIn = () => {
    if (checkedInToday) return;
    const xpGain = 60;
    const stoneGain = user.spiritRoot === 'thuy' ? 50 : 40;
    const dayIdx = getTodayDayIndex();

    setUser((prev) => {
      const weekly = prev.weeklyCheckIns.includes(dayIdx)
        ? prev.weeklyCheckIns
        : [...prev.weeklyCheckIns, dayIdx];
      return {
        ...prev,
        xp: prev.xp + xpGain,
        spiritStones: prev.spiritStones + stoneGain,
        streakDays: prev.streakDays + 1,
        lastCheckInDate: todayKey,
        weeklyCheckIns: weekly,
        activityLog: [
          {
            id: `ci-${Date.now()}`,
            timestamp: 'Vừa xong',
            label: `Điểm danh ngày thứ ${prev.streakDays + 1}`,
            delta: `+${xpGain} tu vi · +${stoneGain} linh thạch`,
          },
          ...prev.activityLog.slice(0, 19),
        ],
      };
    });

    pushToast('Điểm danh thành công', `+${xpGain} tu vi và +${stoneGain} linh thạch.`);
  };

  const handleBreakthrough = () => {
    const nextRealm = getNextRealm(user.realmIndex);
    if (!nextRealm) return;
    const cost = getBreakthroughCost(user.realmIndex, user.spiritRoot);
    if (user.xp < nextRealm.minXp || user.spiritStones < cost) return;

    setUser((prev) => ({
      ...prev,
      realmIndex: prev.realmIndex + 1,
      spiritStones: prev.spiritStones - cost,
      activityLog: [
        {
          id: `bt-${Date.now()}`,
          timestamp: 'Vừa xong',
          label: `Đột phá thành công cảnh giới ${nextRealm.name}`,
          delta: `-${cost} linh thạch`,
        },
        ...prev.activityLog.slice(0, 19),
      ],
    }));

    pushToast(`Đột phá thành công: ${nextRealm.name}`, nextRealm.description);
  };

  const handleUpdateProfile = (name: string, spiritRoot: SpiritRootId) => {
    setUser((prev) => ({ ...prev, name, spiritRoot }));
    const root = getSpiritRoot(spiritRoot);
    pushToast('Đã cập nhật hồ sơ đạo hữu', `${name} · ${root.name}`);
  };

  const handleBuyElixir = (elixirId: string) => {
    const item = ELIXIRS.find((e) => e.id === elixirId);
    if (!item || user.spiritStones < item.cost) return;

    setUser((prev) => ({
      ...prev,
      spiritStones: prev.spiritStones - item.cost,
      inventory: {
        ...prev.inventory,
        [elixirId]: (prev.inventory[elixirId] ?? 0) + 1,
      },
      activityLog: [
        {
          id: `buy-${Date.now()}`,
          timestamp: 'Vừa xong',
          label: `Đổi 1 ${item.name}`,
          delta: `-${item.cost} linh thạch`,
        },
        ...prev.activityLog.slice(0, 19),
      ],
    }));

    pushToast(`Đã đổi ${item.name}`, `Tiêu hao ${item.cost} linh thạch.`);
  };

  const handleUseElixir = (elixirId: string) => {
    const item = ELIXIRS.find((e) => e.id === elixirId);
    const owned = user.inventory[elixirId] ?? 0;
    if (!item || owned <= 0) return;

    const xpGain = user.spiritRoot === 'moc' ? Math.round(item.xpGain * 1.15) : item.xpGain;

    setUser((prev) => ({
      ...prev,
      xp: prev.xp + xpGain,
      inventory: {
        ...prev.inventory,
        [elixirId]: Math.max(0, (prev.inventory[elixirId] ?? 1) - 1),
      },
      activityLog: [
        {
          id: `use-${Date.now()}`,
          timestamp: 'Vừa xong',
          label: `Luyện hóa ${item.name}`,
          delta: `+${formatNumber(xpGain)} tu vi`,
        },
        ...prev.activityLog.slice(0, 19),
      ],
    }));

    pushToast(`Luyện hóa ${item.name}`, `Tăng thêm +${formatNumber(xpGain)} tu vi.`);
  };

  const handleWatchTick = useCallback(
    (movieId: string, episode: number, percent: number) => {
      const movie = MOVIES.find((m) => m.id === movieId);
      setUser((prev) => {
        const xpGain = prev.spiritRoot === 'kim' ? 14 : 12;
        const dropChance = prev.spiritRoot === 'tho' ? 0.45 : 0.3;
        const droppedStones = Math.random() < dropChance ? 8 : 0;

        if (droppedStones > 0) {
          pushToast('Nhặt được Linh Thạch', `+${droppedStones} linh thạch rơi khi xem ${movie?.title ?? 'phim'}.`);
        }

        return {
          ...prev,
          xp: prev.xp + xpGain,
          spiritStones: prev.spiritStones + droppedStones,
          watchedMinutes: prev.watchedMinutes + 1,
          watchHistory: {
            ...prev.watchHistory,
            [movieId]: {
              movieId,
              episode,
              percent,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [pushToast]
  );

  const handleAddComment = (movieId: string, content: string) => {
    const root = getSpiritRoot(user.spiritRoot);
    const newComment: CommentItem = {
      id: `cmt-${Date.now()}`,
      movieId,
      author: user.name,
      realmName: currentRealm.name,
      spiritRoot: root.name,
      content,
      createdAt: 'Vừa xong',
      likes: 0,
    };
    setComments((prev) => [newComment, ...prev]);
    pushToast('Đã đăng bình luận');
  };

  const handleContributeStones = (amount: number) => {
    if (user.spiritStones < amount) return;
    const bonusXp = amount === 50 ? 80 : amount === 150 ? 260 : 750;

    setUser((prev) => ({
      ...prev,
      spiritStones: prev.spiritStones - amount,
      donatedStones: prev.donatedStones + amount,
      xp: prev.xp + bonusXp,
      activityLog: [
        {
          id: `don-${Date.now()}`,
          timestamp: 'Vừa xong',
          label: `Góp ${amount} linh thạch Công Đức`,
          delta: `+${bonusXp} tu vi`,
        },
        ...prev.activityLog.slice(0, 19),
      ],
    }));

    pushToast('Đa tạ đạo hữu đã đóng góp', `Công đức +${amount} linh thạch · Tu vi +${bonusXp}.`);
  };

  const leaderboardEntries: LeaderboardEntry[] = useMemo(() => {
    const me: LeaderboardEntry = {
      id: 'current-user',
      name: user.name,
      realmIndex: user.realmIndex,
      xp: user.xp,
      spiritStones: user.spiritStones,
      donatedStones: user.donatedStones,
      spiritRoot: user.spiritRoot,
      streakDays: user.streakDays,
      isCurrentUser: true,
    };

    return [...COMMUNITY_RANKINGS, me].sort((a, b) => {
      if (b.realmIndex !== a.realmIndex) return b.realmIndex - a.realmIndex;
      return b.xp - a.xp;
    });
  }, [user]);

  const activeMovie = MOVIES.find((m) => m.id === selectedMovieId) ?? MOVIES[0];
  const movieComments = comments.filter((c) => c.movieId === activeMovie.id);

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 dark:bg-[#09090B] text-zinc-900 dark:text-zinc-100">
      <TopBar
        activeRoute={route}
        onNavigate={handleNavigate}
        checkedInToday={checkedInToday}
        onQuickCheckIn={handleCheckIn}
        realmName={currentRealm.name}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-14">
        {route === 'phim' && (
          <HomeView
            movies={MOVIES}
            user={user}
            leaderboardTop={leaderboardEntries}
            checkedInToday={checkedInToday}
            onSelectMovie={handleSelectMovie}
            onToggleFavorite={handleToggleFavorite}
            onCheckIn={handleCheckIn}
            onBreakthrough={handleBreakthrough}
            onNavigate={handleNavigate}
          />
        )}

        {route === 'xem' && (
          <WatchView
            movie={activeMovie}
            episodeNumber={selectedEpisode}
            user={user}
            comments={movieComments}
            onBack={() => handleNavigate('phim')}
            onSelectEpisode={(ep) => setSelectedEpisode(ep)}
            onToggleFavorite={handleToggleFavorite}
            onToggleLike={handleToggleLike}
            onWatchTick={handleWatchTick}
            onAddComment={handleAddComment}
          />
        )}

        {route === 'lich' && (
          <ScheduleView movies={MOVIES} onSelectMovie={handleSelectMovie} />
        )}

        {route === 'tu-vi' && (
          <CultivationView
            user={user}
            checkedInToday={checkedInToday}
            onCheckIn={handleCheckIn}
            onBreakthrough={handleBreakthrough}
            onUpdateProfile={handleUpdateProfile}
            onBuyElixir={handleBuyElixir}
            onUseElixir={handleUseElixir}
          />
        )}

        {route === 'xep-hang' && <LeaderboardView entries={leaderboardEntries} />}

        {route === 'ung-ho' && (
          <SupportGuideView user={user} onContributeStones={handleContributeStones} />
        )}
      </main>

      {/* Quiet Editorial Footer with Theme Switch */}
      <footer className="border-t border-zinc-200/80 dark:border-zinc-800/80 py-6 mb-14 md:mb-0">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">Tiên Ảnh</span>
            <span aria-hidden="true">·</span>
            <span>Kho hoạt hình 3D tu tiên</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNavigate('ung-ho')}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
            >
              Hướng dẫn
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" />
                Giao diện sáng
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" />
                Giao diện tối
              </>
            )}
          </button>
        </div>
      </footer>

      {/* Subtle Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-16 md:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto p-3.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-lg border border-zinc-800 dark:border-zinc-200 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-snug">{toast.title}</p>
                {toast.detail && (
                  <p className="text-[11px] opacity-80 mt-0.5 leading-snug">{toast.detail}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                aria-label="Đóng thông báo"
                className="opacity-60 hover:opacity-100 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
