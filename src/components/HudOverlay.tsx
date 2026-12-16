import React from 'react';
import {
  Grid,
  Lightbulb,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ConstellationLevel } from '../data/levels';
import { NoteInfo, ScaleType, getScaleLabelsForStarCount } from '../audio/harpSynth';

interface HudOverlayProps {
  level: ConstellationLevel;
  totalLevels: number;
  litStarsCount: number;
  litEdgesCount: number;
  currentNote: NoteInfo | null;
  scale: ScaleType;
  muted: boolean;
  releasedEarlyNotice: boolean;
  onHint: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onOpenLevels: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  level,
  totalLevels,
  litStarsCount,
  litEdgesCount,
  currentNote,
  scale,
  muted,
  releasedEarlyNotice,
  onHint,
  onToggleMute,
  onOpenSettings,
  onOpenLevels,
}) => {
  const totalEdges = level.edges.length;
  const totalStars = level.stars.length;
  const progressPct = totalEdges > 0 ? Math.round((litEdgesCount / totalEdges) * 100) : 0;
  const scaleNotes = getScaleLabelsForStarCount(totalStars, scale);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between px-4 py-4 sm:px-6 sm:py-5">
      {/* TOP PERIMETER HUD */}
      <header className="flex items-start justify-between gap-4">
        {/* Left action cluster */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/25 bg-[#0D102B]/90 text-slate-200 transition-transform duration-150 hover:scale-105 hover:border-amber-300/50 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            aria-label="Cài đặt nhạc cụ và âm giai"
            title="Cài đặt nhạc cụ"
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/25 bg-[#0D102B]/90 text-slate-200 transition-transform duration-150 hover:scale-105 hover:border-amber-300/50 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            title={muted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)'}
          >
            {muted ? <VolumeX className="h-5 w-5 text-rose-300" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>

        {/* Center Level + Progress Bar */}
        <div className="flex flex-1 flex-col items-center">
          <div className="flex items-baseline gap-2 text-center">
            <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-2xl">
              Màn {level.id}
            </h1>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="text-sm font-medium text-indigo-200 sm:text-base">
              {level.name}
            </span>
          </div>

          <div className="mt-2 flex w-full max-w-[260px] items-center gap-3 sm:max-w-[320px]">
            <div className="relative h-3 flex-1 overflow-hidden rounded-full border border-indigo-400/35 bg-[#0B0E26]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-[width] duration-150 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="w-11 text-right font-display text-xs font-semibold text-amber-200 tabular-nums sm:text-sm">
              {progressPct}%
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-300/90 tabular-nums">
            <span>
              Đang sáng: <strong className="font-semibold text-amber-300">{litStarsCount}/{totalStars}</strong> sao
            </span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span>
              Nốt đàn:{' '}
              <strong className="font-semibold text-amber-200">
                {currentNote ? currentNote.octaveLabel : '—'}
              </strong>
            </span>
          </div>
        </div>

        {/* Right action cluster */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLevels}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-indigo-400/25 bg-[#0D102B]/90 px-3.5 text-sm font-medium text-slate-200 transition-transform duration-150 hover:scale-105 hover:border-amber-300/50 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
            aria-label="Danh sách màn chơi"
            title={`Chọn màn (${level.id}/${totalLevels})`}
          >
            <Grid className="h-4 w-4" />
            <span className="hidden sm:inline tabular-nums">
              {level.id}/{totalLevels}
            </span>
          </button>
        </div>
      </header>

      {/* BOTTOM PERIMETER HUD */}
      <footer className="flex flex-col items-center gap-2.5">
        {releasedEarlyNotice ? (
          <div className="text-xs font-medium text-amber-200/90">
            Chưa nối kín chòm sao — các ngôi sao đã tắt sáng về ban đầu
          </div>
        ) : litStarsCount === 0 ? (
          <div className="text-xs text-slate-400">
            Giữ một ngôi sao và kéo một nét liền qua toàn bộ chòm sao
          </div>
        ) : null}

        <div className="flex w-full max-w-3xl items-center justify-between gap-3">
          {/* Left: difficulty & edge count metadata */}
          <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex tabular-nums">
            <span>{level.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span>{totalEdges} nét nối</span>
          </div>

          {/* Center: Live Musical Scale Strip reflecting lit stars 1..n */}
          <div
            className="mx-auto flex items-center gap-1 overflow-x-auto rounded-xl border border-indigo-400/20 bg-[#0B0E26]/90 px-2.5 py-1.5 sm:gap-1.5 sm:px-3 sm:py-2"
            aria-label="Thang âm theo số sao đang sáng"
          >
            {scaleNotes.map((note, idx) => {
              const starNum = idx + 1;
              const isActive = starNum <= litStarsCount;
              const isCurrent = starNum === litStarsCount;
              return (
                <div
                  key={starNum}
                  className={`flex min-w-[26px] flex-col items-center rounded-lg px-1 py-0.5 transition-transform duration-150 sm:min-w-[30px] sm:px-1.5 ${
                    isCurrent
                      ? 'scale-110 bg-amber-400/25 text-amber-200'
                      : isActive
                        ? 'bg-amber-400/12 text-amber-300/90'
                        : 'text-slate-500'
                  }`}
                >
                  <span className="text-[10px] leading-none tabular-nums opacity-75">{starNum}</span>
                  <span className="font-display text-[11px] font-semibold leading-tight sm:text-xs">
                    {note.octaveLabel}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Right: Hint */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onHint}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-amber-400/35 bg-[#161436]/95 px-4 text-sm font-semibold text-amber-200 transition-transform duration-150 hover:scale-105 hover:border-amber-300 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
              title="Gợi ý điểm bắt đầu (H)"
            >
              <Lightbulb className="h-4 w-4 text-amber-300" />
              <span>Gợi ý</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
