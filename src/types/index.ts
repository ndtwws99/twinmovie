export type ViewRoute = 'phim' | 'lich' | 'xep-hang' | 'tu-vi' | 'ung-ho' | 'xem' | 'quan-tri';

export type Genre =
  | 'Tu tiên'
  | 'Huyền huyễn'
  | 'Dị năng'
  | 'Xuyên không'
  | 'Kiếm hiệp'
  | 'Mạt thế';

export type SortOption = 'new' | 'likes' | 'long';

export type LibraryFilter = 'all' | 'watching' | 'favorites';

export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1 = Thứ 2 ... 7 = Chủ nhật

export type SpiritRootId = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho';

export interface EpisodeItem {
  number: number;
  title: string;
  durationMin: number;
  releasedAt: string;
  youtubeId?: string;
  youtubeUrl?: string;
}

export interface Movie {
  id: string;
  title: string;
  originalTitle: string;
  subtitle: string;
  synopsis: string;
  genres: Genre[];
  year: number;
  studio: string;
  status: 'Đang phát sóng' | 'Hoàn thành';
  currentEpisode: number;
  totalEpisodes: number;
  episodeDurationMin: number;
  likes: number;
  views: number;
  updatedAt: string; // ISO date string
  scheduleDay: DayOfWeek;
  scheduleTime: string;
  posterUrl?: string;
  heroUrl?: string;
  isCustom?: boolean;
  motif: {
    from: string;
    via: string;
    to: string;
    accent: string;
    symbol: 'sword' | 'lotus' | 'moon' | 'seal';
  };
  episodes: EpisodeItem[];
}

export interface CommentItem {
  id: string;
  movieId: string;
  author: string;
  realmName: string;
  realmIndex?: number;
  isAdmin?: boolean;
  spiritRoot: string;
  content: string;
  createdAt: string;
  likes: number;
}

export interface RealmDefinition {
  index: number;
  name: string;
  stage: string;
  minXp: number;
  breakthroughCost: number; // Linh thạch required to ascend into next realm
  description: string;
}

export interface SpiritRootDefinition {
  id: SpiritRootId;
  name: string;
  element: string;
  bonusLabel: string;
  accentHex: string;
}

export interface ElixirItem {
  id: string;
  name: string;
  tier: string;
  description: string;
  xpGain: number;
  cost: number;
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  label: string;
  delta: string;
}

export interface WatchProgress {
  movieId: string;
  episode: number;
  percent: number;
  updatedAt: string;
}

export interface UserCultivationState {
  name: string;
  spiritRoot: SpiritRootId;
  realmIndex: number;
  xp: number;
  spiritStones: number;
  donatedStones: number;
  streakDays: number;
  lastCheckInDate: string | null; // YYYY-MM-DD
  weeklyCheckIns: number[]; // indices 0..6 (T2..CN)
  inventory: Record<string, number>;
  favorites: string[];
  likedMovies: string[];
  watchHistory: Record<string, WatchProgress>;
  watchedMinutes: number;
  activityLog: ActivityEntry[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  email?: string;
  realmIndex: number;
  xp: number;
  spiritStones: number;
  donatedStones: number;
  spiritRoot: SpiritRootId;
  streakDays: number;
  isCurrentUser?: boolean;
  isAdmin?: boolean;
}

export interface ToastNotice {
  id: string;
  title: string;
  detail?: string;
}
