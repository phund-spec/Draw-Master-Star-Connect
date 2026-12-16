import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface TitleScreenProps {
  onStart: () => void;
  onOpenLevels: () => void;
  completedCount: number;
  totalLevels: number;
  muted: boolean;
  onToggleMute: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  onOpenLevels,
  completedCount,
  totalLevels,
  muted,
  onToggleMute,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-6 py-6 sm:px-10 sm:py-8">
      {/* Top minimal utility corner */}
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium tracking-wide text-slate-300/80 tabular-nums">
          <span>{totalLevels} chòm sao</span>
          <span className="mx-2 text-slate-500" aria-hidden="true">·</span>
          <span>Đã hoàn thành {completedCount}/{totalLevels}</span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/25 bg-[#0D102B]/90 text-slate-200 transition-transform duration-150 hover:scale-105 hover:border-amber-300/50 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          title={muted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)'}
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
      </div>

      {/* Bottom-left / centered lockup leaving top/center constellation clearly visible */}
      <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center">
        {/* Bespoke SVG Constellation Title Lockup */}
        <svg
          viewBox="0 0 420 96"
          className="mb-3 h-auto w-full max-w-[380px] drop-shadow-[0_4px_24px_rgba(250,204,21,0.22)]"
          role="img"
          aria-label="Hòa Âm Tinh Tú"
        >
          <defs>
            <linearGradient id="titleGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="50%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          {/* Decorative constellation flourish */}
          <path
            d="M 46 24 L 84 14 L 116 26"
            fill="none"
            stroke="rgba(253,224,71,0.42)"
            strokeWidth="1.5"
          />
          <path
            d="M 304 26 L 336 14 L 374 24"
            fill="none"
            stroke="rgba(253,224,71,0.42)"
            strokeWidth="1.5"
          />
          <circle cx="46" cy="24" r="2.5" fill="#FDE047" />
          <circle cx="84" cy="14" r="3.5" fill="#FFFBEB" />
          <circle cx="116" cy="26" r="2" fill="#FDE047" />
          <circle cx="304" cy="26" r="2" fill="#FDE047" />
          <circle cx="336" cy="14" r="3.5" fill="#FFFBEB" />
          <circle cx="374" cy="24" r="2.5" fill="#FDE047" />

          <text
            x="210"
            y="62"
            textAnchor="middle"
            fill="url(#titleGold)"
            fontFamily="Outfit, sans-serif"
            fontWeight="700"
            fontSize="40"
            letterSpacing="0.5"
          >
            Hòa Âm Tinh Tú
          </text>
          <text
            x="210"
            y="84"
            textAnchor="middle"
            fill="#CBD5E1"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="500"
            fontSize="13"
            letterSpacing="2"
          >
            NỐI SAO PHÁT NHẠC
          </text>
        </svg>

        <p className="mb-6 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
          Giữ và kéo một nét liền qua tất cả ngôi sao để thắp sáng chòm sao. Thả tay trước khi hoàn thành, các ngôi sao sẽ tắt về ban đầu.
        </p>

        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-amber-400 px-8 py-3 font-display text-base font-bold text-[#07091A] shadow-[0_0_28px_rgba(251,191,36,0.38)] transition-transform duration-150 hover:scale-[1.03] hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
          >
            Bắt Đầu Chơi
          </button>

          <button
            type="button"
            onClick={onOpenLevels}
            className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-indigo-400/30 bg-[#101436]/90 px-6 py-3 font-display text-sm font-semibold text-slate-100 transition-transform duration-150 hover:scale-[1.02] hover:border-amber-300/50 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
          >
            Chọn Màn
          </button>
        </div>

        <p className="mt-5 text-xs text-slate-400">
          Giữ & kéo một nét liền · Enter Bắt đầu · H Gợi ý · M Âm thanh
        </p>
      </div>
    </div>
  );
};
