import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { UserCultivationState } from '../types';
import { formatNumber } from '../data/cultivation';

interface SupportGuideViewProps {
  user: UserCultivationState;
  onContributeStones: (amount: number) => void;
}

const GUIDE_FAQ = [
  {
    q: 'Làm sao để tích lũy Tu Vi và Linh Thạch nhanh nhất?',
    a: 'Bạn nhận tu vi tự động khi xem phim (mỗi 5 giây phát sẽ cộng tu vi), điểm danh hàng ngày tại trang Chủ hoặc Động Phủ, và sử dụng các loại đan dược trong Bảo Khố.',
  },
  {
    q: 'Điều kiện để đột phá sang cảnh giới mới là gì?',
    a: 'Khi thanh tu vi đạt 100% của cảnh giới hiện tại và ví đủ lượng linh thạch yêu cầu, nút Đột phá sẽ tự động mở khóa. Đạo hữu mang Hỏa Linh Căn được giảm 10% linh thạch đột phá.',
  },
  {
    q: 'Dữ liệu lịch sử xem và tu vi được lưu ở đâu?',
    a: 'Mọi tiến độ xem phim, danh sách yêu thích, chuỗi điểm danh và cảnh giới của bạn được lưu trực tiếp trên trình duyệt hiện tại, có thể truy cập tức thì không cần chờ tải.',
  },
  {
    q: 'Công đức Linh Thạch dùng để làm gì?',
    a: 'Đóng góp linh thạch vào Tông Môn giúp tăng điểm Công Đức trên Bảng Xếp Hạng, đồng thời nhận lại lượng tu vi tâm cảnh tương ứng.',
  },
];

const CONTRIBUTION_TIERS = [
  { amount: 50, title: 'Hương Hỏa Tông Môn', bonusXp: 80 },
  { amount: 150, title: 'Hộ Pháp Linh Trận', bonusXp: 260 },
  { amount: 400, title: 'Trưởng Lão Công Đức', bonusXp: 750 },
];

export const SupportGuideView: React.FC<SupportGuideViewProps> = ({
  user,
  onContributeStones,
}) => {
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1
          className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Ủng hộ & Hướng dẫn tu luyện
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl">
          Góp linh thạch duy trì linh mạch Tông Môn hoặc xem nhanh cách tích lũy tu vi và đột phá cảnh giới trên Tiên Ảnh.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
        {/* Left: Support / Contribution */}
        <section className="p-4 sm:p-5 lg:p-6 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Góp Công Đức Linh Thạch
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Đã góp: <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">{formatNumber(user.donatedStones)}</span> linh thạch
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
              Ví: {formatNumber(user.spiritStones)}
            </span>
          </div>

          <div className="space-y-3">
            {CONTRIBUTION_TIERS.map((tier) => {
              const canAfford = user.spiritStones >= tier.amount;
              return (
                <div
                  key={tier.amount}
                  className="p-3.5 sm:p-4 rounded-lg border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {tier.title}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums mt-0.5">
                      Góp {tier.amount} linh thạch · +{tier.bonusXp} tu vi tâm cảnh
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onContributeStones(tier.amount)}
                    className="w-full lg:w-auto px-3.5 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white disabled:opacity-40 text-white dark:text-zinc-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Đóng góp
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Guide FAQ */}
        <section className="p-4 sm:p-5 lg:p-6 rounded-xl bg-white dark:bg-[#121216] border border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Hướng dẫn cho đạo hữu mới
          </h2>

          <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
            {GUIDE_FAQ.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-3 text-left text-sm font-medium text-zinc-900 dark:text-zinc-100 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
