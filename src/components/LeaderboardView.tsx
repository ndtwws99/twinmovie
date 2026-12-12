import React, { useState } from 'react';
import { LeaderboardEntry } from '../types';
import { formatNumber, getRealmByIndex, getSpiritRoot } from '../data/cultivation';
import { CultivatorAvatar, CultivatorName, getVipSpec } from './CultivatorName';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ entries }) => {
  const [tab, setTab] = useState<'xp' | 'donate'>('xp');

  const sorted = [...entries].sort((a, b) => {
    if (tab === 'donate') {
      if (b.donatedStones !== a.donatedStones) return b.donatedStones - a.donatedStones;
      return b.spiritStones - a.spiritStones;
    }
    if (b.realmIndex !== a.realmIndex) return b.realmIndex - a.realmIndex;
    return b.xp - a.xp;
  });

  const userRank = sorted.findIndex((e) => e.isCurrentUser) + 1;

  return (
    <div className="space-y-6">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1
            className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Bảng xếp hạng đạo hữu
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Thứ hạng hiện tại của bạn:{' '}
            <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400 font-semibold">
              #{userRank}
            </span>{' '}
            trong {sorted.length} đạo hữu nổi bật.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Loại bảng xếp hạng"
          className="grid grid-cols-2 lg:inline-flex items-center p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full lg:w-auto"
        >
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'xp'}
            onClick={() => setTab('xp')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'xp'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            Top Tu Vi
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'donate'}
            onClick={() => setTab('donate')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'donate'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            Top Công Đức
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Compact List (< 1024px) — Zero horizontal overflow, zero column wrapping */}
      <div className="lg:hidden rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
        {sorted.map((entry, idx) => {
          const realm = getRealmByIndex(entry.realmIndex);
          const vip = getVipSpec(entry.realmIndex);
          return (
            <div
              key={entry.id}
              className={`px-3.5 py-3 flex items-center justify-between gap-3 ${
                entry.isCurrentUser ? 'bg-amber-500/8 dark:bg-amber-500/10' : ''
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span
                  className={`font-mono tabular-nums text-xs w-5 shrink-0 ${
                    idx < 3
                      ? 'text-amber-600 dark:text-amber-400 font-semibold'
                      : 'text-zinc-400'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <CultivatorAvatar
                  name={entry.name}
                  realmIndex={entry.realmIndex}
                  isAdmin={entry.isAdmin}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <CultivatorName
                      name={entry.name}
                      realmIndex={entry.realmIndex}
                      isAdmin={entry.isAdmin}
                      className="text-sm truncate"
                    />
                    {entry.isCurrentUser && (
                      <span className="text-[11px] text-zinc-400 whitespace-nowrap shrink-0">
                        (Bạn)
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                    {realm.name} · {entry.isAdmin ? 'ADMIN MAX' : vip.tierLabel}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="font-mono tabular-nums text-sm font-semibold text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                  {formatNumber(tab === 'xp' ? entry.xp : entry.donatedStones)}
                </p>
                <p className="text-[10px] text-zinc-400 whitespace-nowrap">
                  {tab === 'xp' ? 'tu vi' : 'linh thạch'}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Editorial Table (lg+) — Strict single-line cells */}
      <div className="hidden lg:block rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200/80 dark:border-zinc-800/80 text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
              <th className="py-3.5 pl-5 pr-3 font-medium w-16">Hạng</th>
              <th className="py-3.5 px-3 font-medium">Đạo hiệu</th>
              <th className="py-3.5 px-3 font-medium">Cảnh giới</th>
              <th className="py-3.5 px-3 font-medium">Linh căn</th>
              <th className="py-3.5 px-3 font-medium text-right">Chuỗi</th>
              <th className="py-3.5 pl-3 pr-5 font-medium text-right">
                {tab === 'xp' ? 'Tổng Tu Vi' : 'Công Đức (Linh thạch)'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70 text-sm">
            {sorted.map((entry, idx) => {
              const realm = getRealmByIndex(entry.realmIndex);
              const root = getSpiritRoot(entry.spiritRoot);
              const vip = getVipSpec(entry.realmIndex);
              return (
                <tr
                  key={entry.id}
                  className={
                    entry.isCurrentUser
                      ? 'bg-amber-500/8 dark:bg-amber-500/10'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/40'
                  }
                >
                  <td className="py-3.5 pl-5 pr-3 font-mono tabular-nums text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                    <span className={idx < 3 ? 'text-amber-600 dark:text-amber-400 font-semibold' : ''}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CultivatorAvatar
                        name={entry.name}
                        realmIndex={entry.realmIndex}
                        isAdmin={entry.isAdmin}
                        size="sm"
                      />
                      <CultivatorName
                        name={entry.name}
                        realmIndex={entry.realmIndex}
                        isAdmin={entry.isAdmin}
                        className="text-sm max-w-[240px] truncate"
                      />
                      {entry.isCurrentUser && (
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal shrink-0">
                          · Bạn
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-xs text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                    <span>{realm.name}</span>
                    <span className="mx-1.5 text-zinc-400">·</span>
                    <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      {entry.isAdmin ? 'ADMIN MAX' : vip.tierLabel}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                    {root.name}
                  </td>
                  <td className="py-3.5 px-3 text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400 text-right whitespace-nowrap">
                    {entry.streakDays} ngày
                  </td>
                  <td className="py-3.5 pl-3 pr-5 font-mono tabular-nums text-sm font-semibold text-zinc-900 dark:text-zinc-100 text-right whitespace-nowrap">
                    {formatNumber(tab === 'xp' ? entry.xp : entry.donatedStones)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
