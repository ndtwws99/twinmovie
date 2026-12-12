import React, { useState } from 'react';
import { Check, LogOut, Pencil, Sparkles } from 'lucide-react';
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

interface CultivationViewProps {
  user: UserCultivationState;
  account: AuthAccountInfo | null;
  checkedInToday: boolean;
  onCheckIn: () => void;
  onBreakthrough: () => void;
  onUpdateProfile: (name: string, spiritRoot: SpiritRootId) => void;
  onBuyElixir: (elixirId: string) => void;
  onUseElixir: (elixirId: string) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export const CultivationView: React.FC<CultivationViewProps> = ({
  user,
  account,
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
          Math.round(((user.xp - currentRealm.minXp) / (nextRealm.minXp - currentRealm.minXp)) * 100)
        )
      )
    : 100;

  const xpReady = Boolean(nextRealm) && user.xp >= (nextRealm?.minXp ?? Infinity);
  const stonesReady = user.spiritStones >= breakthroughCost;
  const canBreakthrough = xpReady && stonesReady;

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draftName.trim();
    if (clean) {
      onUpdateProfile(clean.slice(0, 32), user.spiritRoot);
    }
    setEditingName(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap text-xs text-zinc-500 dark:text-zinc-400">
            <span>Động phủ cá nhân</span>
            <span aria-hidden="true">·</span>
            <span>{rootInfo.name}</span>
            {account?.email ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{account.email}</span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline ml-1 cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="text-amber-600 dark:text-amber-400 font-medium hover:underline cursor-pointer"
                >
                  Đăng nhập tài khoản
                </button>
              </>
            )}
          </div>

          {editingName ? (
            <form onSubmit={saveName} className="flex items-center gap-2">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={32}
                autoFocus
                className="px-3 py-1.5 rounded-lg text-base font-semibold bg-white dark:bg-zinc-900 border border-amber-500 text-zinc-900 dark:text-zinc-100 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer"
              >
                Lưu
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftName(user.name);
                  setEditingName(false);
                }}
                className="px-3 py-1.5 rounded-lg text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                Hủy
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2.5">
              <h1
                className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {user.name}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setDraftName(user.name);
                  setEditingName(true);
                }}
                aria-label="Đổi đạo hiệu"
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Clean Key Stats Strip */}
        <div className="flex items-center gap-6 sm:gap-8">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Cảnh giới</p>
            <p className="text-base font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
              {currentRealm.name}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Tu vi</p>
            <p className="text-base font-semibold font-mono tabular-nums text-zinc-900 dark:text-zinc-100 mt-0.5">
              {formatNumber(user.xp)}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Linh thạch</p>
            <p className="text-base font-semibold font-mono tabular-nums text-zinc-900 dark:text-zinc-100 mt-0.5">
              {formatNumber(user.spiritStones)}
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-8 items-start">
        {/* Left Column: Breakthrough + Weekly Check-in + Realm Ladder */}
        <div className="space-y-6">
          {/* Breakthrough Card */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  {currentRealm.name} · {currentRealm.stage}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  {currentRealm.description}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400 shrink-0">
                {progressRatio}%
              </span>
            </div>

            <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all duration-200"
                style={{ width: `${progressRatio}%` }}
              />
            </div>

            {nextRealm ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <div className="text-xs text-zinc-500 dark:text-zinc-400 space-y-0.5">
                  <p>
                    Mục tiêu kế tiếp: <strong className="text-zinc-900 dark:text-zinc-100">{nextRealm.name}</strong>
                  </p>
                  <p className="font-mono tabular-nums">
                    Cần {formatNumber(nextRealm.minXp)} tu vi · {formatNumber(breakthroughCost)} linh thạch
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onBreakthrough}
                  disabled={!canBreakthrough}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {canBreakthrough
                    ? `Đột phá ${nextRealm.name}`
                    : !xpReady
                      ? 'Chưa đủ tu vi'
                      : 'Chưa đủ linh thạch'}
                </button>
              </div>
            ) : (
              <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                Đạo hữu đã đạt đỉnh phong Chân Tiên của Tiên Ảnh.
              </p>
            )}
          </section>

          {/* 7-Day Daily Check-in Strip */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Điểm danh hàng ngày
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Chuỗi hiện tại: <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">{user.streakDays} ngày</span> · Thưởng +60 tu vi & +{user.spiritRoot === 'thuy' ? 50 : 40} linh thạch
                </p>
              </div>

              <button
                type="button"
                onClick={onCheckIn}
                disabled={checkedInToday}
                className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white disabled:opacity-45 text-white dark:text-zinc-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                {checkedInToday ? 'Đã điểm danh' : 'Điểm danh ngay'}
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {SCHEDULE_DAYS.map((day, idx) => {
                const checked = user.weeklyCheckIns.includes(idx);
                const isToday = idx === todayIndex;
                return (
                  <div
                    key={day.day}
                    className={`py-3 rounded-lg border text-center ${
                      checked
                        ? 'border-amber-500/40 bg-amber-500/10'
                        : isToday
                          ? 'border-zinc-400 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-900'
                          : 'border-zinc-200/80 dark:border-zinc-800/80'
                    }`}
                  >
                    <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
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

          {/* Spirit Root Selection */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Ngũ Hành Linh Căn
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {rootInfo.bonusLabel}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {SPIRIT_ROOTS.map((root) => {
                const selected = user.spiritRoot === root.id;
                return (
                  <button
                    key={root.id}
                    type="button"
                    onClick={() => onUpdateProfile(user.name, root.id)}
                    className={`py-2.5 px-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-amber-500 bg-amber-500/10 text-zinc-950 dark:text-zinc-50'
                        : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <span className="block text-xs font-semibold">{root.element}</span>
                    <span className="block text-[11px] opacity-75 truncate">{root.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 10-Realm Ladder */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Hệ thống cảnh giới
            </h2>

            <ol className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {REALMS.map((realm) => {
                const isCurrent = realm.index === user.realmIndex;
                const isPassed = realm.index < user.realmIndex;
                return (
                  <li
                    key={realm.index}
                    className="py-2.5 flex items-center justify-between gap-4 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono tabular-nums text-zinc-400 w-5 shrink-0">
                        {String(realm.index + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`font-semibold truncate ${
                          isCurrent
                            ? 'text-amber-600 dark:text-amber-400'
                            : isPassed
                              ? 'text-zinc-900 dark:text-zinc-100'
                              : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {realm.name}
                      </span>
                      <span className="hidden sm:inline text-zinc-400 truncate">
                        {realm.stage}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400 shrink-0">
                      {isCurrent ? 'Hiện tại' : `${formatNumber(realm.minXp)} tu vi`}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* Right Column: Elixir Pavilion & Activity Log */}
        <div className="space-y-6">
          {/* Elixir Shop & Bag */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Đan Dược & Bảo Khố
              </h2>
              <span className="text-xs font-mono tabular-nums text-amber-600 dark:text-amber-400">
                {formatNumber(user.spiritStones)} linh thạch
              </span>
            </div>

            <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {ELIXIRS.map((elixir) => {
                const owned = user.inventory[elixir.id] ?? 0;
                const canAfford = user.spiritStones >= elixir.cost;
                const actualGain =
                  user.spiritRoot === 'moc' ? Math.round(elixir.xpGain * 1.15) : elixir.xpGain;

                return (
                  <div key={elixir.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {elixir.name}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {elixir.tier} · +{formatNumber(actualGain)} tu vi
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400 shrink-0">
                        Đang có: {owned}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      {elixir.description}
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onBuyElixir(elixir.id)}
                        disabled={!canAfford}
                        className="flex-1 py-1.5 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        Đổi ({elixir.cost} linh thạch)
                      </button>

                      <button
                        type="button"
                        onClick={() => onUseElixir(elixir.id)}
                        disabled={owned <= 0}
                        className="py-1.5 px-3.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 text-white disabled:text-zinc-500 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        Dùng
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Activity Log */}
          <section className="p-6 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Sổ tu luyện gần đây
            </h2>

            <ul className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {user.activityLog.slice(0, 7).map((entry) => (
                <li key={entry.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="text-zinc-800 dark:text-zinc-200 truncate">{entry.label}</p>
                    <p className="text-zinc-400 mt-0.5">{entry.timestamp}</p>
                  </div>
                  <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400 shrink-0">
                    {entry.delta}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
