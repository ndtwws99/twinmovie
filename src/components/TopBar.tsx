import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Flame,
  Film,
  HeartHandshake,
  LogOut,
  Moon,
  Sun,
  Trophy,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import { ViewRoute } from '../types';
import { formatNumber } from '../data/cultivation';
import { CultivatorAvatar, CultivatorName } from './CultivatorName';

export interface AuthAccountInfo {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface TopBarProps {
  activeRoute: ViewRoute;
  onNavigate: (route: ViewRoute) => void;
  checkedInToday: boolean;
  onQuickCheckIn: () => void;
  realmName: string;
  realmIndex: number;
  spiritStones: number;
  cultivatorName: string;
  account: AuthAccountInfo | null;
  isAdmin: boolean;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

const BASE_NAV_ITEMS: {
  id: Exclude<ViewRoute, 'xem'>;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'phim', label: 'Phim hay', shortLabel: 'Phim', icon: Film },
  { id: 'lich', label: 'Lịch chiếu', shortLabel: 'Lịch', icon: Calendar },
  { id: 'xep-hang', label: 'Xếp hạng', shortLabel: 'Top', icon: Trophy },
  { id: 'tu-vi', label: 'Tu vi', shortLabel: 'Tu vi', icon: Flame },
  { id: 'ung-ho', label: 'Ủng hộ', shortLabel: 'Ủng hộ', icon: HeartHandshake },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeRoute,
  onNavigate,
  checkedInToday,
  onQuickCheckIn,
  realmName,
  realmIndex,
  spiritStones,
  cultivatorName,
  account,
  isAdmin,
  theme,
  onToggleTheme,
  onOpenAuth,
  onSignOut,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const effectiveRoute = activeRoute === 'xem' ? 'phim' : activeRoute;

  const navItems = isAdmin
    ? [
        ...BASE_NAV_ITEMS,
        { id: 'quan-tri' as const, label: 'Đăng phim', shortLabel: 'Đăng', icon: Upload },
      ]
    : BASE_NAV_ITEMS;

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 h-15 lg:h-16 bg-stone-50/90 dark:bg-[#09090B]/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="max-w-[1280px] mx-auto h-full px-3.5 sm:px-5 lg:px-6 flex items-center justify-between gap-3 lg:gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('phim')}
            className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Tiên Ảnh
          </button>

          {/* Zone 2: Desktop Navigation Links (lg+ only; tablet uses mobile bottom nav) */}
          <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => {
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

          {/* Zone 3: Theme Toggle + Account/Login Control */}
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
              className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="relative shrink-0" ref={menuRef}>
              {account ? (
                <>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    className={`inline-flex items-center gap-2 pl-1.5 pr-2.5 sm:pr-3 py-1.5 rounded-lg border bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      isAdmin
                        ? 'border-amber-500/60 dark:border-amber-500/50'
                        : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    <CultivatorAvatar
                      name={cultivatorName}
                      photoURL={account.photoURL}
                      realmIndex={realmIndex}
                      isAdmin={isAdmin}
                      size="sm"
                    />
                    <CultivatorName
                      name={cultivatorName}
                      realmIndex={realmIndex}
                      isAdmin={isAdmin}
                      className="text-xs max-w-[92px] sm:max-w-[130px] truncate"
                    />
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-[#121216] border border-zinc-200 dark:border-zinc-800 shadow-xl p-3 space-y-2.5 z-50"
                    >
                      <div className="pb-2.5 border-b border-zinc-200/80 dark:border-zinc-800/80">
                        <CultivatorName
                          name={cultivatorName}
                          realmIndex={realmIndex}
                          isAdmin={isAdmin}
                          className="text-sm max-w-full"
                        />
                        {account.email && (
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                            {isAdmin ? `Quản trị tối cao · ${account.email}` : account.email}
                          </p>
                        )}
                        <p className="text-xs text-amber-600 dark:text-amber-400 font-mono tabular-nums mt-1.5">
                          {realmName} · {formatNumber(spiritStones)} linh thạch
                        </p>
                      </div>

                      {!checkedInToday && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onQuickCheckIn();
                            setMenuOpen(false);
                          }}
                          className="w-full py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Điểm danh hôm nay
                        </button>
                      )}

                      <div className="space-y-0.5">
                        {isAdmin && (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              onNavigate('quan-tri');
                              setMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Đăng video YouTube (Admin)</span>
                          </button>
                        )}

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onNavigate('tu-vi');
                            setMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <UserIcon className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span className="truncate">Động phủ & Hồ sơ tu vi</span>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            onSignOut();
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">Đăng xuất</span>
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  Đăng nhập
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Bottom Navigation (< 1024px) */}
      <nav
        aria-label="Điều hướng di động và máy tính bảng"
        className={`lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-stone-50/95 dark:bg-[#0C0C0F]/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 grid ${
          isAdmin ? 'grid-cols-6' : 'grid-cols-5'
        }`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = effectiveRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-w-0 px-0.5 flex flex-col items-center justify-center gap-0.5 text-[10px] sm:text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="sm:hidden whitespace-nowrap truncate max-w-full">
                {item.shortLabel}
              </span>
              <span className="hidden sm:inline whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
