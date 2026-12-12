import {
  ElixirItem,
  LeaderboardEntry,
  RealmDefinition,
  SpiritRootDefinition,
  SpiritRootId,
  UserCultivationState,
} from '../types';

export const REALMS: RealmDefinition[] = [
  {
    index: 0,
    name: 'Luyện Khí',
    stage: 'Tầng 1 – 9',
    minXp: 0,
    breakthroughCost: 50,
    description: 'Dẫn linh khí nhập thể, khai mở kinh mạch bước đầu.',
  },
  {
    index: 1,
    name: 'Trúc Cơ',
    stage: 'Sơ · Trung · Hậu kỳ',
    minXp: 250,
    breakthroughCost: 120,
    description: 'Ngưng tụ chân nguyên thành dịch, thoát thai hoán cốt.',
  },
  {
    index: 2,
    name: 'Kim Đan',
    stage: 'Nhất – Cửu chuyển',
    minXp: 700,
    breakthroughCost: 260,
    description: 'Kết thành Kim Đan trong đan điền, thọ nguyên tăng vọt.',
  },
  {
    index: 3,
    name: 'Nguyên Anh',
    stage: 'Sơ · Trung · Hậu kỳ',
    minXp: 1500,
    breakthroughCost: 480,
    description: 'Phá đan thành anh, thần thức bao trùm ngàn dặm.',
  },
  {
    index: 4,
    name: 'Hóa Thần',
    stage: 'Sơ · Trung · Hậu kỳ',
    minXp: 2800,
    breakthroughCost: 850,
    description: 'Nguyên thần giao cảm thiên địa, điều động pháp tắc sơ cấp.',
  },
  {
    index: 5,
    name: 'Luyện Hư',
    stage: 'Sơ · Trung · Hậu kỳ',
    minXp: 4800,
    breakthroughCost: 1400,
    description: 'Hóa thực thành hư, xuyên phá không gian trong chớp mắt.',
  },
  {
    index: 6,
    name: 'Hợp Thể',
    stage: 'Sơ · Trung · Hậu kỳ',
    minXp: 7600,
    breakthroughCost: 2200,
    description: 'Nguyên thần cùng nhục thân quy nhất, uy năng kinh thiên.',
  },
  {
    index: 7,
    name: 'Đại Thừa',
    stage: 'Đỉnh phong',
    minXp: 11500,
    breakthroughCost: 3400,
    description: 'Đứng đầu phàm giới, tích tụ nội lực chuẩn bị nghênh lôi kiếp.',
  },
  {
    index: 8,
    name: 'Độ Kiếp',
    stage: 'Cửu trọng thiên lôi',
    minXp: 16800,
    breakthroughCost: 5000,
    description: 'Vượt qua thiên kiếp tẩy lễ, bước một chân vào tiên môn.',
  },
  {
    index: 9,
    name: 'Chân Tiên',
    stage: 'Bất hủ',
    minXp: 24000,
    breakthroughCost: 0,
    description: 'Trường sinh bất diệt, tiêu dao ngoài tam giới.',
  },
];

export const SPIRIT_ROOTS: SpiritRootDefinition[] = [
  {
    id: 'kim',
    name: 'Kim Linh Căn',
    element: 'Kim',
    bonusLabel: '+10% tốc độ tích lũy tu vi khi xem phim',
    accentHex: '#F59E0B',
  },
  {
    id: 'moc',
    name: 'Mộc Linh Căn',
    element: 'Mộc',
    bonusLabel: '+15% hiệu quả khi dùng đan dược',
    accentHex: '#10B981',
  },
  {
    id: 'thuy',
    name: 'Thủy Linh Căn',
    element: 'Thủy',
    bonusLabel: '+10 linh thạch mỗi lần điểm danh',
    accentHex: '#38BDF8',
  },
  {
    id: 'hoa',
    name: 'Hỏa Linh Căn',
    element: 'Hỏa',
    bonusLabel: 'Giảm 10% linh thạch tiêu hao khi đột phá',
    accentHex: '#F97316',
  },
  {
    id: 'tho',
    name: 'Thổ Linh Căn',
    element: 'Thổ',
    bonusLabel: 'Tăng tỷ lệ nhặt linh thạch khi cày tập mới',
    accentHex: '#D97706',
  },
];

export const ELIXIRS: ElixirItem[] = [
  {
    id: 'tu-khi-dan',
    name: 'Tụ Khí Đan',
    tier: 'Nhất phẩm',
    description: 'Bổ sung linh lực căn bản, phù hợp giai đoạn Luyện Khí và Trúc Cơ.',
    xpGain: 90,
    cost: 40,
  },
  {
    id: 'truc-co-dan',
    name: 'Trúc Cơ Đan',
    tier: 'Nhị phẩm',
    description: 'Tinh thuần chân nguyên, đẩy nhanh quá trình tích lũy tu vi.',
    xpGain: 240,
    cost: 100,
  },
  {
    id: 'kim-dan-lo',
    name: 'Thanh Liên Đan Lộ',
    tier: 'Tam phẩm',
    description: 'Chiết xuất từ linh thảo ngàn năm, tăng mạnh tu vi tức thì.',
    xpGain: 620,
    cost: 240,
  },
  {
    id: 'tinh-hoa-linh-tuy',
    name: 'Cửu Chuyển Linh Tủy',
    tier: 'Tứ phẩm',
    description: 'Dành cho cao thủ Nguyên Anh trở lên bế quan xung kích cảnh giới.',
    xpGain: 1500,
    cost: 550,
  },
];

export const COMMUNITY_RANKINGS: LeaderboardEntry[] = [
  {
    id: 'dao-1',
    name: 'Hàn Lập · Thanh Trúc',
    realmIndex: 7,
    xp: 12940,
    spiritStones: 4820,
    donatedStones: 2600,
    spiritRoot: 'moc',
    streakDays: 42,
  },
  {
    id: 'dao-2',
    name: 'Vương Lâm · Cổ Thần',
    realmIndex: 6,
    xp: 9850,
    spiritStones: 3910,
    donatedStones: 1950,
    spiritRoot: 'thuy',
    streakDays: 36,
  },
  {
    id: 'dao-3',
    name: 'Tiêu Viêm · Dị Hỏa',
    realmIndex: 5,
    xp: 6420,
    spiritStones: 3140,
    donatedStones: 3200,
    spiritRoot: 'hoa',
    streakDays: 29,
  },
  {
    id: 'dao-4',
    name: 'Thạch Hạo · Hoang Thiên',
    realmIndex: 5,
    xp: 5210,
    spiritStones: 2480,
    donatedStones: 1400,
    spiritRoot: 'kim',
    streakDays: 24,
  },
  {
    id: 'dao-5',
    name: 'La Phong · Tinh Vẫn',
    realmIndex: 4,
    xp: 3890,
    spiritStones: 1980,
    donatedStones: 1120,
    spiritRoot: 'kim',
    streakDays: 19,
  },
  {
    id: 'dao-6',
    name: 'Lục Tuyết Kỳ · Thiên Gia',
    realmIndex: 3,
    xp: 2340,
    spiritStones: 1620,
    donatedStones: 980,
    spiritRoot: 'thuy',
    streakDays: 16,
  },
  {
    id: 'dao-7',
    name: 'Bạch Tiểu Thuần',
    realmIndex: 2,
    xp: 1180,
    spiritStones: 950,
    donatedStones: 640,
    spiritRoot: 'moc',
    streakDays: 11,
  },
  {
    id: 'dao-8',
    name: 'Mạnh Hạo · Đệ Cửu Sơn',
    realmIndex: 1,
    xp: 560,
    spiritStones: 720,
    donatedStones: 420,
    spiritRoot: 'tho',
    streakDays: 7,
  },
];

export const INITIAL_USER_STATE: UserCultivationState = {
  name: 'Đạo Hữu Vô Danh',
  spiritRoot: 'kim',
  realmIndex: 0,
  xp: 140,
  spiritStones: 160,
  donatedStones: 0,
  streakDays: 2,
  lastCheckInDate: null,
  weeklyCheckIns: [0, 1],
  inventory: {
    'tu-khi-dan': 2,
    'truc-co-dan': 1,
  },
  favorites: ['tien-nghich', 'pham-nhan-tu-tien'],
  likedMovies: ['tien-nghich'],
  watchHistory: {
    'tien-nghich': {
      movieId: 'tien-nghich',
      episode: 68,
      percent: 42,
      updatedAt: '2026-12-11T14:20:00.000Z',
    },
    'pham-nhan-tu-tien': {
      movieId: 'pham-nhan-tu-tien',
      episode: 124,
      percent: 78,
      updatedAt: '2026-12-10T21:15:00.000Z',
    },
  },
  watchedMinutes: 145,
  activityLog: [
    {
      id: 'init-1',
      timestamp: 'Hôm nay',
      label: 'Nhập môn Tiên Ảnh · Khai mở Kim Linh Căn',
      delta: '+160 linh thạch',
    },
    {
      id: 'init-2',
      timestamp: 'Hôm nay',
      label: 'Xem Tiên Nghịch — Tập 68',
      delta: '+45 tu vi',
    },
  ],
};

export function getRealmByIndex(index: number): RealmDefinition {
  const clamped = Math.max(0, Math.min(REALMS.length - 1, index));
  return REALMS[clamped];
}

export function getNextRealm(index: number): RealmDefinition | null {
  if (index >= REALMS.length - 1) return null;
  return REALMS[index + 1];
}

export function getSpiritRoot(id: SpiritRootId): SpiritRootDefinition {
  return SPIRIT_ROOTS.find((r) => r.id === id) ?? SPIRIT_ROOTS[0];
}

export function getBreakthroughCost(realmIndex: number, spiritRoot: SpiritRootId): number {
  const current = getRealmByIndex(realmIndex);
  if (spiritRoot === 'hoa') {
    return Math.round(current.breakthroughCost * 0.9);
  }
  return current.breakthroughCost;
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDayIndex(): number {
  // 0 = Thứ 2 ... 6 = Chủ nhật
  const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon ...
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function formatNumber(n: number): string {
  return n.toLocaleString('vi-VN');
}
