import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, updateProfile } from 'firebase/auth';
import { Moon, Sun, X } from 'lucide-react';
import {
  CommentItem,
  EpisodeItem,
  LeaderboardEntry,
  Movie,
  SpiritRootId,
  ToastNotice,
  UserCultivationState,
  ViewRoute,
} from './types';
import {
  COMMUNITY_RANKINGS,
  ELIXIRS,
  INITIAL_USER_STATE,
  REALMS,
  formatNumber,
  getBreakthroughCost,
  getNextRealm,
  getRealmByIndex,
  getSpiritRoot,
  getTodayDayIndex,
  getTodayKey,
} from './data/cultivation';
import { INITIAL_COMMENTS, MOVIES } from './data/movies';
import { auth, isAdminEmail } from './lib/firebase';
import { AuthAccountInfo, TopBar } from './components/TopBar';
import { AuthModal } from './components/AuthModal';
import { HomeView } from './components/HomeView';
import { WatchView } from './components/WatchView';
import { ScheduleView } from './components/ScheduleView';
import { CultivationView } from './components/CultivationView';
import { LeaderboardView } from './components/LeaderboardView';
import { SupportGuideView } from './components/SupportGuideView';
import { AdminStudioView } from './components/AdminStudioView';

const STORAGE_USER_PREFIX = 'tien_anh_user_v1';
const STORAGE_COMMENTS_KEY = 'tien_anh_comments_v1';
const STORAGE_THEME_KEY = 'tien_anh_theme_v1';
const STORAGE_CUSTOM_MOVIES_KEY = 'tien_anh_custom_movies_v1';
const STORAGE_CUSTOM_EPISODES_KEY = 'tien_anh_custom_episodes_v1';
const STORAGE_MANAGED_ACCOUNTS_KEY = 'tien_anh_managed_accounts_v1';

const MAX_REALM_INDEX = REALMS.length - 1;
const ROOT_ADMIN_EMAIL = 'ndtwws99@gmail.com';

function loadManagedAccounts(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_MANAGED_ACCOUNTS_KEY);
    if (!raw) return COMMUNITY_RANKINGS;
    const parsed = JSON.parse(raw) as LeaderboardEntry[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : COMMUNITY_RANKINGS;
  } catch {
    return COMMUNITY_RANKINGS;
  }
}

function loadCustomMovies(): Movie[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_MOVIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Movie[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadCustomEpisodes(): Record<string, EpisodeItem[]> {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_EPISODES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, EpisodeItem[]>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function getStorageKey(uid?: string | null): string {
  return uid ? `${STORAGE_USER_PREFIX}_${uid}` : STORAGE_USER_PREFIX;
}

function loadUserState(uid?: string | null, fallbackName?: string | null): UserCultivationState {
  try {
    const raw = localStorage.getItem(getStorageKey(uid));
    if (!raw) {
      return fallbackName
        ? { ...INITIAL_USER_STATE, name: fallbackName.slice(0, 32) }
        : INITIAL_USER_STATE;
    }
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
  const [account, setAccount] = useState<AuthAccountInfo | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [user, setUser] = useState<UserCultivationState>(() => loadUserState(null));
  const [comments, setComments] = useState<CommentItem[]>(loadComments);
  const [customMovies, setCustomMovies] = useState<Movie[]>(loadCustomMovies);
  const [customEpisodes, setCustomEpisodes] = useState<Record<string, EpisodeItem[]>>(loadCustomEpisodes);
  const [managedAccounts, setManagedAccounts] = useState<LeaderboardEntry[]>(loadManagedAccounts);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const matchedManagedAccount = useMemo(() => {
    const email = account?.email?.trim().toLowerCase();
    if (!email) return null;
    return managedAccounts.find((a) => a.email?.toLowerCase() === email) ?? null;
  }, [account?.email, managedAccounts]);

  const isRootAdmin = isAdminEmail(account?.email);
  const isAdmin = isRootAdmin || Boolean(matchedManagedAccount?.isAdmin);

  // Merge base catalog with admin-published movies and YouTube episodes
  const allMovies: Movie[] = useMemo(() => {
    const mergeEpisodes = (movie: Movie): Movie => {
      const extra = customEpisodes[movie.id] ?? [];
      if (extra.length === 0) return movie;
      const byNumber = new Map<number, EpisodeItem>();
      for (const ep of movie.episodes) {
        byNumber.set(ep.number, ep);
      }
      for (const ep of extra) {
        byNumber.set(ep.number, ep);
      }
      const merged = Array.from(byNumber.values()).sort((a, b) => b.number - a.number);
      const maxEp = merged.reduce((acc, item) => Math.max(acc, item.number), movie.currentEpisode);
      return {
        ...movie,
        currentEpisode: maxEp,
        totalEpisodes: Math.max(movie.totalEpisodes, maxEp),
        episodes: merged,
        updatedAt: new Date().toISOString(),
      };
    };

    return [...customMovies.map(mergeEpisodes), ...MOVIES.map(mergeEpisodes)];
  }, [customMovies, customEpisodes]);

  // Persist custom movies, YouTube episodes, and managed accounts
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_MOVIES_KEY, JSON.stringify(customMovies));
    } catch {
      // Ignore storage errors
    }
  }, [customMovies]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_EPISODES_KEY, JSON.stringify(customEpisodes));
    } catch {
      // Ignore storage errors
    }
  }, [customEpisodes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MANAGED_ACCOUNTS_KEY, JSON.stringify(managedAccounts));
    } catch {
      // Ignore storage errors
    }
  }, [managedAccounts]);

  // Listen to Firebase Auth state, auto-elevate root admin to max level, and apply admin overrides
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const nextAccount: AuthAccountInfo = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName,
          photoURL: fbUser.photoURL,
        };
        setAccount(nextAccount);
        const fallbackName =
          fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : null);
        let loaded = loadUserState(fbUser.uid, fallbackName);

        const emailLower = fbUser.email?.trim().toLowerCase();
        if (isAdminEmail(emailLower)) {
          loaded = {
            ...loaded,
            name: loaded.name === INITIAL_USER_STATE.name ? 'Thiên Đạo Chí Tôn' : loaded.name,
            realmIndex: MAX_REALM_INDEX,
            xp: Math.max(loaded.xp, 99999),
            spiritStones: Math.max(loaded.spiritStones, 99999),
            donatedStones: Math.max(loaded.donatedStones, 9999),
            streakDays: Math.max(loaded.streakDays, 99),
          };
        } else if (emailLower) {
          const override = loadManagedAccounts().find(
            (a) => a.email?.toLowerCase() === emailLower
          );
          if (override) {
            const targetRealm = getRealmByIndex(override.realmIndex);
            loaded = {
              ...loaded,
              realmIndex: override.realmIndex,
              xp: Math.max(loaded.xp, targetRealm.minXp),
            };
          }
        }

        setUser(loaded);
      } else {
        setAccount(null);
        setUser(loadUserState(null));
      }
    });
    return () => unsubscribe();
  }, []);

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

  // Persist user cultivation state scoped to the active account (or guest)
  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(account?.uid), JSON.stringify(user));
    } catch {
      // Ignore storage errors
    }
  }, [user, account?.uid]);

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
    const movie = allMovies.find((m) => m.id === movieId);
    if (!movie) return;
    setSelectedMovieId(movieId);
    setSelectedEpisode(episode ?? movie.currentEpisode);
    setRoute('xem');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (movieId: string) => {
    const movie = allMovies.find((m) => m.id === movieId);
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
    if (auth.currentUser && name !== auth.currentUser.displayName) {
      updateProfile(auth.currentUser, { displayName: name }).catch(() => {});
    }
    const root = getSpiritRoot(spiritRoot);
    pushToast('Đã cập nhật hồ sơ đạo hữu', `${name} · ${root.name}`);
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      pushToast('Đã đăng xuất khỏi tài khoản');
    } catch {
      pushToast('Không thể đăng xuất lúc này');
    }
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
      const movie = allMovies.find((m) => m.id === movieId);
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
    [allMovies, pushToast]
  );

  const handlePublishEpisode = (movieId: string, episode: EpisodeItem) => {
    if (!isAdmin) return;
    const movie = allMovies.find((m) => m.id === movieId);
    setCustomEpisodes((prev) => {
      const existing = (prev[movieId] ?? []).filter((e) => e.number !== episode.number);
      return {
        ...prev,
        [movieId]: [episode, ...existing],
      };
    });
    pushToast(
      'Đã đăng tập YouTube mới',
      `${movie?.title ?? 'Phim'} · Tập ${episode.number}`
    );
  };

  const handlePublishNewMovie = (movie: Movie) => {
    if (!isAdmin) return;
    setCustomMovies((prev) => [movie, ...prev]);
    pushToast('Đã đăng bộ phim mới', `${movie.title} (nguồn YouTube)`);
  };

  const handleDeleteMovie = (movieId: string) => {
    if (!isAdmin) return;
    setCustomMovies((prev) => prev.filter((m) => m.id !== movieId));
    setCustomEpisodes((prev) => {
      const copy = { ...prev };
      delete copy[movieId];
      return copy;
    });
    pushToast('Đã xóa bộ phim khỏi kho');
  };

  const handleDeleteEpisode = (movieId: string, episodeNumber: number) => {
    if (!isAdmin) return;
    setCustomEpisodes((prev) => ({
      ...prev,
      [movieId]: (prev[movieId] ?? []).filter((e) => e.number !== episodeNumber),
    }));
    setCustomMovies((prev) =>
      prev.map((m) =>
        m.id === movieId
          ? { ...m, episodes: m.episodes.filter((e) => e.number !== episodeNumber) }
          : m
      )
    );
    pushToast(`Đã gỡ tập ${episodeNumber}`);
  };

  const handleChangeAccountRealm = (accountId: string, nextRealmIndex: number) => {
    if (!isAdmin) return;
    const clamped = Math.max(0, Math.min(MAX_REALM_INDEX, nextRealmIndex));
    const targetRealm = getRealmByIndex(clamped);

    if (accountId === 'current-user') {
      if (isRootAdmin) return;
      setUser((prev) => ({
        ...prev,
        realmIndex: clamped,
        xp: targetRealm.minXp,
      }));
      pushToast(`Đã điều chỉnh cấp bậc`, `Cảnh giới mới: ${targetRealm.name}`);
      return;
    }

    const found = managedAccounts.find((a) => a.id === accountId);
    if (!found || found.email?.toLowerCase() === ROOT_ADMIN_EMAIL) return;

    const direction = clamped > found.realmIndex ? 'Nâng cấp' : 'Hạ cấp';
    setManagedAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? {
              ...acc,
              realmIndex: clamped,
              xp: targetRealm.minXp + (clamped === MAX_REALM_INDEX ? 5000 : 120),
            }
          : acc
      )
    );

    pushToast(`${direction} thành công`, `${found.name} → ${targetRealm.name}`);
  };

  const handleToggleAccountAdmin = (accountId: string) => {
    if (!isAdmin) return;
    const found = managedAccounts.find((a) => a.id === accountId);
    if (!found || found.email?.toLowerCase() === ROOT_ADMIN_EMAIL) return;

    const nextIsAdmin = !found.isAdmin;
    setManagedAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId ? { ...acc, isAdmin: nextIsAdmin } : acc
      )
    );
    pushToast(
      nextIsAdmin ? 'Đã cấp quyền Quản trị' : 'Đã gỡ quyền Quản trị',
      found.name
    );
  };

  const handleAddManagedAccount = (name: string, email: string, realmIndex: number) => {
    if (!isAdmin) return;
    const clamped = Math.max(0, Math.min(MAX_REALM_INDEX, realmIndex));
    const targetRealm = getRealmByIndex(clamped);
    const cleanEmail = email.trim().toLowerCase();

    setManagedAccounts((prev) => {
      const existing = prev.find((a) => a.email?.toLowerCase() === cleanEmail);
      if (existing) {
        return prev.map((a) =>
          a.id === existing.id
            ? {
                ...a,
                name: name || a.name,
                realmIndex: clamped,
                xp: targetRealm.minXp + 100,
              }
            : a
        );
      }
      const created: LeaderboardEntry = {
        id: `acc-${Date.now().toString(36)}`,
        name,
        email: cleanEmail,
        realmIndex: clamped,
        xp: targetRealm.minXp + 100,
        spiritStones: 500,
        donatedStones: 0,
        spiritRoot: 'kim',
        streakDays: 1,
        isAdmin: cleanEmail === ROOT_ADMIN_EMAIL,
      };
      return [created, ...prev];
    });

    pushToast('Đã lưu cấp bậc đạo hữu', `${name} (${cleanEmail}) · ${targetRealm.name}`);
  };

  const handleAddComment = (movieId: string, content: string) => {
    const root = getSpiritRoot(user.spiritRoot);
    const newComment: CommentItem = {
      id: `cmt-${Date.now()}`,
      movieId,
      author: user.name,
      realmName: currentRealm.name,
      realmIndex: user.realmIndex,
      isAdmin,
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
      email: account?.email ?? undefined,
      realmIndex: user.realmIndex,
      xp: user.xp,
      spiritStones: user.spiritStones,
      donatedStones: user.donatedStones,
      spiritRoot: user.spiritRoot,
      streakDays: user.streakDays,
      isCurrentUser: true,
      isAdmin,
    };

    const others = managedAccounts.filter(
      (a) => !account?.email || a.email?.toLowerCase() !== account.email.toLowerCase()
    );

    return [...others, me].sort((a, b) => {
      if (b.realmIndex !== a.realmIndex) return b.realmIndex - a.realmIndex;
      return b.xp - a.xp;
    });
  }, [user, account?.email, isAdmin, managedAccounts]);

  const activeMovie = allMovies.find((m) => m.id === selectedMovieId) ?? allMovies[0];
  const movieComments = comments.filter((c) => c.movieId === activeMovie.id);

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-stone-50 dark:bg-[#09090B] text-zinc-900 dark:text-zinc-100">
      <TopBar
        activeRoute={route}
        onNavigate={handleNavigate}
        checkedInToday={checkedInToday}
        onQuickCheckIn={handleCheckIn}
        realmName={currentRealm.name}
        realmIndex={user.realmIndex}
        spiritStones={user.spiritStones}
        cultivatorName={user.name}
        account={account}
        isAdmin={isAdmin}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-3.5 sm:px-5 lg:px-6 pt-5 sm:pt-6 lg:pt-8 pb-20 lg:pb-14">
        {route === 'phim' && (
          <HomeView
            movies={allMovies}
            user={user}
            isAdmin={isAdmin}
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
          <ScheduleView movies={allMovies} onSelectMovie={handleSelectMovie} />
        )}

        {route === 'tu-vi' && (
          <CultivationView
            user={user}
            account={account}
            isAdmin={isAdmin}
            checkedInToday={checkedInToday}
            onCheckIn={handleCheckIn}
            onBreakthrough={handleBreakthrough}
            onUpdateProfile={handleUpdateProfile}
            onBuyElixir={handleBuyElixir}
            onUseElixir={handleUseElixir}
            onOpenAuth={() => setAuthModalOpen(true)}
            onSignOut={handleSignOut}
          />
        )}

        {route === 'xep-hang' && <LeaderboardView entries={leaderboardEntries} />}

        {route === 'ung-ho' && (
          <SupportGuideView user={user} onContributeStones={handleContributeStones} />
        )}

        {route === 'quan-tri' && (
          <AdminStudioView
            account={account}
            isAdmin={isAdmin}
            movies={allMovies}
            managedAccounts={leaderboardEntries}
            onOpenAuth={() => setAuthModalOpen(true)}
            onPublishEpisode={handlePublishEpisode}
            onPublishNewMovie={handlePublishNewMovie}
            onDeleteMovie={handleDeleteMovie}
            onDeleteEpisode={handleDeleteEpisode}
            onWatchMovie={handleSelectMovie}
            onChangeAccountRealm={handleChangeAccountRealm}
            onToggleAccountAdmin={handleToggleAccountAdmin}
            onAddManagedAccount={handleAddManagedAccount}
          />
        )}
      </main>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(msg) => pushToast(msg)}
      />

      {/* Quiet Editorial Footer with Theme Switch */}
      <footer className="border-t border-zinc-200/80 dark:border-zinc-800/80 py-5 mb-14 lg:mb-0">
        <div className="max-w-[1280px] mx-auto px-3.5 sm:px-5 lg:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-2.5 flex-wrap justify-center">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 whitespace-nowrap">Tiên Ảnh</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">Kho hoạt hình 3D tu tiên</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNavigate('ung-ho')}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap cursor-pointer"
            >
              Hướng dẫn
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
          className="fixed bottom-16 lg:bottom-6 right-3.5 sm:right-6 z-50 flex flex-col gap-2 max-w-[calc(100vw-28px)] sm:max-w-xs w-full pointer-events-none"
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
