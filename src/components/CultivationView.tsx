import React, { useState } from 'react';
import { Check, CheckCircle2, Circle, LogOut, Pencil, Sparkles } from 'lucide-react';
import { SpiritRootId, UserCultivationState } from '../types';
import {
  ELIXIRS,
  REALMS,
  SPIRIT_ROOTS,
  formatNumber,
  getBreakthroughCost,
  getNextRealm,
  getRealmByIndex,
  getSpiritRoot,
  getTodayDayIndex,
} from '../data/cultivation';
import { SCHEDULE_DAYS } from '../data/movies';
import { AuthAccountInfo } from './TopBar';
import { CultivatorAvatar, CultivatorName, getVipSpec } from './CultivatorName';

interface CultivationViewProps {
  user: UserCultivationState;
  account: AuthAccountInfo | null;
  isAdmin: boolean;
  checkedInToday: boolean;
  onCheckIn: () => void;
  onBreakthrough: () => void;
  onUpdateProfile: (name: string, spiritRoot: SpiritRootId) => void;
  onBuyElixir: (elixirId: string) => void;
  onUseElixir: (elixirId: string) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

const SHORT_ROOT_PERK: Record<SpiritRootId, string> = {
  kim: '+10% Tu vi xem phim',
  moc: '+15% Tu vi đan dược',
  thuy: '+10 Linh thạch điểm danh',
  hoa: '-10% phí đột phá',
  tho: 'Dễ nhặt Linh thạch hơn',
};

export const CultivationView: React.FC<CultivationViewProps> = ({
  user,
  account,
  isAdmin,
  checkedInToday,
  onCheckIn,
  onBreakthrough,
  onUpdateProfile,
  onBuyElixir,
  onUseElixir,
  onOpenAuth,
  onSignOut,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(user.name);
  const [activeTab, setActiveTab] = useState<'train' | 'levels' | 'history'>('train');

  const currentRealm = getRealmByIndex(user.realmIndex);
  const nextRealm = getNextRealm(user.realmIndex);
  const rootInfo = getSpiritRoot(user.spiritRoot);
  const breakthroughCost = getBreakthroughCost(user.realmIndex, user.spiritRoot);
  const todayIndex = getTodayDayIndex();

  const progressRatio = nextRealm
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((user.xp - currentRealm.minXp) / (nextRealm.minXp - currentRealm.minXp)) * 100
          )
        )
      )
    : 100;

  const missingXp = nextRealm ? Math.max(0, nextRealm.minXp - user.xp) : 0;
  const missingStones = nextRealm ? Math.max(0, breakthroughCost - user.spiritStones) : 0;
  const xpReady = Boolean(nextRealm) && missingXp === 0;
  const stonesReady = Boolean(nextRealm) && missingStones === 0;
  const canBreakthrough = xpReady && stonesReady;

  const checkInStones = user.spiritRoot === 'thuy' ? 50 : 40;

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draftName.trim();
    if (clean) {
      onUpdateProfile(clean.slice(0, 32), user.spiritRoot);
    }
    setEditingName(false);
  };

  return (
    <div className="space-y-6">
      {/* 1. Unified Profile + Level Progress Card */}
      <section className="p-4 sm:p-5 lg:p-6 rounded-2xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-5">
        {/* Top Row: Avatar, Name, Account, Key Numbers */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="space-y-1.5 min-w-0">
            {editingName ? (
              <form onSubmit={saveName} className="flex items-center gap-2 flex-wrap">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={32}
                  autoFocus
                  className="min-w-0 flex-1 sm:flex-none sm:w-56 px-3 py-1.5 rounded-lg text-base font-semibold bg-white dark:bg-zinc-900 border border-amber-500 text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(user.name);
                    setEditingName(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Hủy
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-3 min-w-0">
                <CultivatorAvatar
                  name={user.name}
                  photoURL={account?.photoURL}
                  realmIndex={user.realmIndex}
                  isAdmin={isAdmin}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <h1
                      className="text-lg sm:text-2xl font-bold tracking-tight min-w-0"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      <CultivatorName
                        name={user.name}
                        realmIndex={user.realmIndex}
                        isAdmin={isAdmin}
                        className="truncate max-w-[180px] sm:max-w-[300px]"
                      />
                    </h1>
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
                      {isAdmin ? 'ADMIN MAX' : getVipSpec(user.realmIndex).tierLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftName(user.name);
                        setEditingName(true);
                      }}
                      aria-label="Đổi tên hiển thị"
                      className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors shrink-0 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 min-w-0 flex-wrap">
                    <span className="whitespace-nowrap">{rootInfo.name}</span>
                    {account?.email ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate max-w-[165px] sm:max-w-[260px]">
                          {account.email}
                        </span>
                        <button
                          type="button"
                          onClick={onSignOut}
                          className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <LogOut className="w-3 h-3 shrink-0" />
                          Đăng xuất
                        </button>
                      </>
                    ) : (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={onOpenAuth}
                          className="text-amber-600 dark:text-amber-400 font-medium hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Đăng nhập
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 3 Clean Numbers */}
          <div className="grid grid-cols-3 gap-3 w-full lg:w-auto lg:flex lg:items-center lg:gap-8 shrink-0">
            <div className="min-w-0">
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                Cấp {user.realmIndex + 1}/{REALMS.length}
              </p>
              <p className="text-sm sm:text-base font-semibold text-amber-600 dark:text-amber-400 mt-0.5 truncate whitespace-nowrap">
                {currentRealm.name}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                Tu vi (EXP)
              </p>
              <p className="text-sm sm:text-base font-semibold font-mono tabular-nums text-zinc-900 dark:text-zinc-100 mt-0.5 truncate whitespace-nowrap">
                {formatNumber(user.xp)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                Linh thạch (Xu)
              </p>
              <p className="text-sm sm:text-base font-semibold font-mono tabular-nums text-zinc-900 dark:text-zinc-100 mt-0.5 truncate whitespace-nowrap">
                {formatNumber(user.spiritStones)}
              </p>
            </div>
          </div>
        </div>

        {/* Breakthrough Progress + Clear 2-Condition Checklist + Direct Actions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {nextRealm
                ? `Tiến độ lên cấp ${nextRealm.index + 1}: ${nextRealm.name}`
                : 'Đã đạt cấp tối đa: Chân Tiên (Cấp 10/10)'}
            </span>
            <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400 font-semibold whitespace-nowrap shrink-0">
              {progressRatio}%
            </span>
          </div>

          <div className="h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all duration-200"
              style={{ width: `${progressRatio}%` }}
            />
          </div>

          {nextRealm && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
              <div className="px-3.5 py-2.5 rounded-lg bg-stone-50 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300 min-w-0">
                  {xpReady ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-zinc-400 shrink-0" />
                  )}
                  <span className="truncate">
                    Tu vi cần: <strong className="font-mono tabular-nums">{formatNumber(nextRealm.minXp)}</strong>
                  </span>
                </span>
                <span
                  className={`font-mono tabular-nums whitespace-nowrap shrink-0 ${
                    xpReady
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {xpReady ? 'Đã đủ' : `Thiếu ${formatNumber(missingXp)}`}
                </span>
              </div>

              <div className="px-3.5 py-2.5 rounded-lg bg-stone-50 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300 min-w-0">
                  {stonesReady ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-zinc-400 shrink-0" />
                  )}
                  <span className="truncate">
                    Phí đột phá: <strong className="font-mono tabular-nums">{formatNumber(breakthroughCost)}</strong> linh thạch
                  </span>
                </span>
                <span
                  className={`font-mono tabular-nums whitespace-nowrap shrink-0 ${
                    stonesReady
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {stonesReady ? 'Đã đủ' : `Thiếu ${formatNumber(missingStones)}`}
                </span>
              </div>
            </div>
          )}

          {/* Primary Actions Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCheckIn}
              disabled={checkedInToday}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white disabled:opacity-45 text-white dark:text-zinc-950 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              {checkedInToday
                ? 'Đã điểm danh hôm nay'
                : `Điểm danh (+60 Tu vi · +${checkInStones} Linh thạch)`}
            </button>

            {nextRealm && (
              <button
                type="button"
                onClick={onBreakthrough}
                disabled={!canBreakthrough}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                {canBreakthrough
                  ? `Đột phá lên ${nextRealm.name}`
                  : !xpReady
                    ? `Cần thêm ${formatNumber(missingXp)} Tu vi`
                    : `Cần thêm ${formatNumber(missingStones)} Linh thạch`}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Simple 3-Step Visual Guide */}
      <section
        aria-label="Cách tu luyện đơn giản"
        className="grid grid-cols-1 lg:grid-cols-3 gap-2.5"
      >
        {[
          {
            step: 'Bước 1',
            title: 'Xem phim & Điểm danh',
            desc: 'Xem phim tự cộng Tu vi mỗi 5 giây. Điểm danh nhận thêm Linh thạch.',
          },
          {
            step: 'Bước 2',
            title: 'Mua & Dùng Đan dược',
            desc: 'Dùng Linh thạch đổi Đan dược để tăng Tu vi nhanh hơn bất cứ lúc nào.',
          },
          {
            step: 'Bước 3',
            title: 'Bấm Đột phá lên cấp',
            desc: 'Đủ 2 điều kiện là lên Cảnh giới mới và mở màu phát sáng VIP cao hơn.',
          },
        ].map((item) => (
          <div
            key={item.step}
            className="px-4 py-3 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80"
          >
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              <span className="text-amber-600 dark:text-amber-400 font-mono mr-1.5">
                {item.step}
              </span>
              {item.title}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </section>

      {/* 3. Clean 3-Tab Switcher to keep the page uncluttered */}
      <div
        role="tablist"
        aria-label="Mục tu luyện"
        className="grid grid-cols-3 lg:inline-flex items-center p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full lg:w-auto"
      >
        {(
          [
            { id: 'train', label: 'Tăng tốc & Linh căn', shortLabel: 'Tăng tốc' },
            { id: 'levels', label: 'Lộ trình 10 cấp VIP', shortLabel: '10 cấp VIP' },
            { id: 'history', label: 'Lịch sử tu luyện', shortLabel: 'Lịch sử' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-2.5 lg:px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <span className="lg:hidden">{tab.shortLabel}</span>
            <span className="hidden lg:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: Daily 7-Day Streak + Spirit Root + Elixirs */}
      {activeTab === 'train' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left: 7-Day Streak + Spirit Root */}
          <div className="space-y-6 min-w-0">
            <section className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Điểm danh tuần này
                </h2>
                <span className="text-xs font-mono tabular-nums text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
                  Chuỗi {user.streakDays} ngày
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {SCHEDULE_DAYS.map((day, idx) => {
                  const checked = user.weeklyCheckIns.includes(idx);
                  const isToday = idx === todayIndex;
                  return (
                    <div
                      key={day.day}
                      className={`py-2.5 px-1 rounded-lg border text-center min-w-0 ${
                        checked
                          ? 'border-amber-500/40 bg-amber-500/10'
                          : isToday
                            ? 'border-zinc-400 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-900'
                            : 'border-zinc-200/80 dark:border-zinc-800/80'
                      }`}
                    >
                      <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                        {day.short}
                      </span>
                      <div className="mt-1.5 flex justify-center">
                        {checked ? (
                          <span className="w-5 h-5 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        ) : (
                          <span className="w-5 h-5 rounded-full border border-zinc-300 dark:border-zinc-700" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Spirit Root — plain perks directly on each card */}
            <section className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-3.5">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Chọn Linh Căn (đổi miễn phí)
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Mỗi hệ cộng thêm 1 ưu đãi tự động khi xem phim hoặc lên cấp.
                </p>
              </div>

              <div className="space-y-2">
                {SPIRIT_ROOTS.map((root) => {
                  const selected = user.spiritRoot === root.id;
                  return (
                    <button
                      key={root.id}
                      type="button"
                      onClick={() => onUpdateProfile(user.name, root.id)}
                      className={`w-full px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-amber-500 bg-amber-500/10 text-zinc-950 dark:text-zinc-50'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{root.name}</p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                          {SHORT_ROOT_PERK[root.id]}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-medium whitespace-nowrap shrink-0 ${
                          selected
                            ? 'text-amber-600 dark:text-amber-400 font-semibold'
                            : 'text-zinc-400'
                        }`}
                      >
                        {selected ? 'Đang dùng' : 'Chọn'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right: Simple Elixir Booster Shop */}
          <section className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-4 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Đan Dược tăng nhanh Tu vi
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Dùng Linh thạch để mua, sau đó bấm Dùng để cộng ngay Tu vi.
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
                {formatNumber(user.spiritStones)} xu
              </span>
            </div>

            <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {ELIXIRS.map((elixir) => {
                const owned = user.inventory[elixir.id] ?? 0;
                const canAfford = user.spiritStones >= elixir.cost;
                const actualGain =
                  user.spiritRoot === 'moc'
                    ? Math.round(elixir.xpGain * 1.15)
                    : elixir.xpGain;

                return (
                  <div
                    key={elixir.id}
                    className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {elixir.name}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400 mt-0.5 whitespace-nowrap">
                        +{formatNumber(actualGain)} Tu vi · Giá {elixir.cost} Linh thạch
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onBuyElixir(elixir.id)}
                        disabled={!canAfford}
                        className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                      >
                        Mua
                      </button>

                      <button
                        type="button"
                        onClick={() => onUseElixir(elixir.id)}
                        disabled={owned <= 0}
                        className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 text-white disabled:text-zinc-500 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                      >
                        Dùng ({owned})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Clear 10-Level VIP Progression Ladder */}
      {activeTab === 'levels' && (
        <section className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              10 Cảnh giới & Hiệu ứng phát sáng VIP
            </h2>
            <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
              Cấp {user.realmIndex + 1}/10
            </span>
          </div>

          <ol className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
            {REALMS.map((realm) => {
              const isCurrent = realm.index === user.realmIndex;
              const isPassed = realm.index < user.realmIndex;
              const vip = getVipSpec(realm.index);
              return (
                <li
                  key={realm.index}
                  className={`py-3 flex items-center justify-between gap-3 text-xs ${
                    isCurrent ? 'bg-amber-500/[0.06] -mx-4 px-4 sm:-mx-5 sm:px-5' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono tabular-nums text-zinc-400 w-10 whitespace-nowrap shrink-0">
                      Cấp {realm.index + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <CultivatorName
                          name={realm.name}
                          realmIndex={realm.index}
                          className="text-xs sm:text-sm truncate"
                        />
                        <span className="text-[11px] font-mono text-zinc-400 whitespace-nowrap shrink-0">
                          {vip.tierLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                        Mốc {formatNumber(realm.minXp)} Tu vi
                        {realm.breakthroughCost > 0
                          ? ` · Phí lên cấp kế: ${formatNumber(realm.breakthroughCost)} Linh thạch`
                          : ' · Cảnh giới tối đa'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-mono tabular-nums whitespace-nowrap shrink-0 ${
                      isCurrent
                        ? 'text-amber-600 dark:text-amber-400 font-semibold'
                        : isPassed
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-zinc-400'
                    }`}
                  >
                    {isCurrent ? 'Hiện tại' : isPassed ? 'Đã đạt' : 'Chưa mở'}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* TAB 3: Recent Activity Log */}
      {activeTab === 'history' && (
        <section className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Hoạt động tu luyện gần đây
          </h2>

          {user.activityLog.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
              Chưa có hoạt động nào. Hãy xem phim hoặc điểm danh để bắt đầu!
            </p>
          ) : (
            <ul className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {user.activityLog.slice(0, 12).map((entry) => (
                <li
                  key={entry.id}
                  className="py-2.5 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="text-zinc-800 dark:text-zinc-200 truncate">{entry.label}</p>
                    <p className="text-zinc-400 mt-0.5 whitespace-nowrap">{entry.timestamp}</p>
                  </div>
                  <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
                    {entry.delta}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
};
