import React from 'react';
import { Calendar, Flame, Film, HeartHandshake, Trophy } from 'lucide-react';
import { ViewRoute } from '../types';

interface TopBarProps {
  activeRoute: ViewRoute;
  onNavigate: (route: ViewRoute) => void;
  checkedInToday: boolean;
  onQuickCheckIn: () => void;
  realmName: string;
}

const NAV_ITEMS: { id: Exclude<ViewRoute, 'xem'>; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'phim', label: 'Phim hay', icon: Film },
  { id: 'lich', label: 'Lịch chiếu', icon: Calendar },
  { id: 'xep-hang', label: 'Xếp hạng', icon: Trophy },
  { id: 'tu-vi', label: 'Tu vi', icon: Flame },
  { id: 'ung-ho', label: 'Ủng hộ', icon: HeartHandshake },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeRoute,
  onNavigate,
  checkedInToday,
  onQuickCheckIn,
  realmName,
}) => {
  const effectiveRoute = activeRoute === 'xem' ? 'phim' : activeRoute;

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-stone-50/90 dark:bg-[#09090B]/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('phim')}
            className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Tiên Ảnh
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = effectiveRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm ${
                    isActive
                      ? 'text-zinc-950 dark:text-zinc-50'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-amber-600 dark:bg-amber-500"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {checkedInToday ? (
              <button
                type="button"
                onClick={() => onNavigate('tu-vi')}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                {realmName}
              </button>
            ) : (
              <button
                type="button"
                onClick={onQuickCheckIn}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                Điểm danh
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation (56px compact thumb bar) */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-stone-50/95 dark:bg-[#0C0C0F]/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = effectiveRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
