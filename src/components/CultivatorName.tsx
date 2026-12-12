import React from 'react';
import { Crown } from 'lucide-react';

interface VipStyleSpec {
  gradient: string;
  glow: string;
  ringShadow: string;
  tierLabel: string;
}

// Escalating VIP luminous glow from lowest realm (0: Luyện Khí) to max realm (9: Chân Tiên)
const REALM_VIP_STYLES: VipStyleSpec[] = [
  // 0: Luyện Khí — Soft Jade Mist
  {
    gradient: 'linear-gradient(90deg, #0d9488, #2dd4bf, #0d9488)',
    glow: '0 0 8px rgba(45, 212, 191, 0.35)',
    ringShadow: '0 0 0 1px rgba(45, 212, 191, 0.45), 0 0 8px -2px rgba(45, 212, 191, 0.35)',
    tierLabel: 'VIP 1',
  },
  // 1: Trúc Cơ — Emerald Aura
  {
    gradient: 'linear-gradient(90deg, #059669, #34d399, #10b981)',
    glow: '0 0 9px rgba(16, 185, 129, 0.4)',
    ringShadow: '0 0 0 1px rgba(52, 211, 153, 0.5), 0 0 10px -2px rgba(16, 185, 129, 0.42)',
    tierLabel: 'VIP 2',
  },
  // 2: Kim Đan — Azure Sky Shimmer
  {
    gradient: 'linear-gradient(90deg, #0284c7, #38bdf8, #0ea5e9)',
    glow: '0 0 10px rgba(56, 189, 248, 0.45)',
    ringShadow: '0 0 0 1px rgba(56, 189, 248, 0.55), 0 0 11px -2px rgba(14, 165, 233, 0.48)',
    tierLabel: 'VIP 3',
  },
  // 3: Nguyên Anh — Sapphire Indigo Luminance
  {
    gradient: 'linear-gradient(90deg, #4f46e5, #818cf8, #6366f1)',
    glow: '0 0 10px rgba(129, 140, 248, 0.48)',
    ringShadow: '0 0 0 1px rgba(129, 140, 248, 0.58), 0 0 12px -2px rgba(99, 102, 241, 0.5)',
    tierLabel: 'VIP 4',
  },
  // 4: Hóa Thần — Imperial Violet Glow
  {
    gradient: 'linear-gradient(90deg, #7c3aed, #c084fc, #a855f7)',
    glow: '0 0 11px rgba(192, 132, 252, 0.5)',
    ringShadow: '0 0 0 1px rgba(192, 132, 252, 0.6), 0 0 13px -2px rgba(168, 85, 247, 0.52)',
    tierLabel: 'VIP 5',
  },
  // 5: Luyện Hư — Rose Amethyst Glow
  {
    gradient: 'linear-gradient(90deg, #c026d3, #f472b6, #d946ef)',
    glow: '0 0 12px rgba(244, 114, 182, 0.52)',
    ringShadow: '0 0 0 1.25px rgba(244, 114, 182, 0.62), 0 0 14px -2px rgba(217, 70, 239, 0.54)',
    tierLabel: 'VIP 6',
  },
  // 6: Hợp Thể — Crimson Flame Halo
  {
    gradient: 'linear-gradient(90deg, #ea580c, #fb923c, #f97316)',
    glow: '0 0 12px rgba(251, 146, 60, 0.55)',
    ringShadow: '0 0 0 1.25px rgba(251, 146, 60, 0.65), 0 0 15px -2px rgba(234, 88, 12, 0.56)',
    tierLabel: 'VIP 7',
  },
  // 7: Đại Thừa — Solar Amber Radiance
  {
    gradient: 'linear-gradient(90deg, #d97706, #fbbf24, #f59e0b)',
    glow: '0 0 13px rgba(251, 191, 36, 0.58)',
    ringShadow: '0 0 0 1.5px rgba(251, 191, 36, 0.7), 0 0 16px -2px rgba(245, 158, 11, 0.58)',
    tierLabel: 'VIP 8',
  },
  // 8: Độ Kiếp — Lightning Gold-White Aura
  {
    gradient: 'linear-gradient(90deg, #d97706, #fde047, #fef08a, #f59e0b)',
    glow: '0 0 14px rgba(253, 224, 71, 0.62)',
    ringShadow: '0 0 0 1.5px rgba(253, 224, 71, 0.75), 0 0 18px -2px rgba(250, 204, 21, 0.62)',
    tierLabel: 'VIP 9',
  },
  // 9: Chân Tiên — Celestial Immortal Gold-Jade
  {
    gradient: 'linear-gradient(90deg, #f59e0b, #fef08a, #5eead4, #fbbf24)',
    glow: '0 0 15px rgba(251, 191, 36, 0.68)',
    ringShadow: '0 0 0 1.5px rgba(254, 240, 138, 0.85), 0 0 20px -2px rgba(245, 158, 11, 0.65)',
    tierLabel: 'VIP MAX',
  },
];

export function getVipSpec(realmIndex: number): VipStyleSpec {
  const clamped = Math.max(0, Math.min(REALM_VIP_STYLES.length - 1, realmIndex));
  return REALM_VIP_STYLES[clamped];
}

interface CultivatorNameProps {
  name: string;
  realmIndex: number;
  isAdmin?: boolean;
  className?: string;
  showAdminIcon?: boolean;
}

export const CultivatorName: React.FC<CultivatorNameProps> = ({
  name,
  realmIndex,
  isAdmin = false,
  className = '',
  showAdminIcon = true,
}) => {
  if (isAdmin) {
    return (
      <span className={`inline-flex items-center gap-1.5 font-semibold ${className}`}>
        {showAdminIcon && (
          <Crown
            className="w-3.5 h-3.5 text-amber-400 shrink-0"
            style={{ filter: 'drop-shadow(0 0 6px rgba(244, 63, 94, 0.65))' }}
            aria-hidden="true"
          />
        )}
        <span className="admin-text-flow truncate">{name}</span>
      </span>
    );
  }

  const spec = getVipSpec(realmIndex);
  return (
    <span
      className={`vip-text-flow font-semibold inline-block ${className}`}
      style={{
        backgroundImage: spec.gradient,
        filter: `drop-shadow(${spec.glow})`,
      }}
    >
      {name}
    </span>
  );
};

interface CultivatorAvatarProps {
  name: string;
  photoURL?: string | null;
  realmIndex: number;
  isAdmin?: boolean;
  size?: 'sm' | 'md';
}

export const CultivatorAvatar: React.FC<CultivatorAvatarProps> = ({
  name,
  photoURL,
  realmIndex,
  isAdmin = false,
  size = 'sm',
}) => {
  const spec = getVipSpec(realmIndex);
  const initial = (name || 'Đ').trim().charAt(0).toUpperCase();
  const dim = size === 'md' ? 'w-9 h-9 text-sm' : 'w-6 h-6 text-xs';

  return (
    <span
      className={`${dim} rounded-md overflow-hidden flex items-center justify-center font-bold shrink-0 ${
        isAdmin ? 'admin-aura-ring text-white' : 'text-zinc-950'
      }`}
      style={{
        background: isAdmin
          ? 'linear-gradient(135deg, #f43f5e, #f59e0b, #ec4899)'
          : spec.gradient,
        boxShadow: isAdmin ? undefined : spec.ringShadow,
      }}
    >
      {photoURL ? (
        <img
          src={photoURL}
          alt={name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      ) : (
        initial
      )}
    </span>
  );
};
