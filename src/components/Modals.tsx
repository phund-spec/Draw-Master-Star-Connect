import React, { useState } from 'react';
import { Check, Music, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { ConstellationLevel } from '../data/levels';
import { InstrumentType, ScaleType } from '../audio/harpSynth';

interface LevelCompleteModalProps {
  level: ConstellationLevel;
  hasNextLevel: boolean;
  isReplaying: boolean;
  onReplayMelody: () => void;
  onNextLevel: () => void;
  onReplayLevel: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  level,
  hasNextLevel,
  isReplaying,
  onReplayMelody,
  onNextLevel,
  onReplayLevel,
}) => {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#040511]/75 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-complete-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-amber-300/30 bg-[#0F1333] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.65)] sm:p-7">
        <div className="mb-1 flex items-center justify-between text-xs font-medium text-amber-300/90 tabular-nums">
          <span>Màn {level.id} hoàn thành</span>
          <span>{level.stars.length} ngôi sao · {level.edges.length} nét nối</span>
        </div>

        <h2
          id="level-complete-title"
          className="font-display text-2xl font-bold text-white sm:text-3xl"
        >
          {level.name}
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          Chòm sao đã bừng sáng trọn vẹn và ngân vang đủ {level.stars.length} cung bậc âm thanh.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onNextLevel}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 font-display text-base font-bold text-[#07091A] transition-transform duration-150 hover:scale-[1.02] hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            <span>{hasNextLevel ? 'Màn Tiếp Theo' : 'Quay Về Màn 1'}</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onReplayMelody}
              disabled={isReplaying}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-indigo-400/30 bg-[#171C47] px-4 py-2.5 text-sm font-semibold text-amber-200 transition-transform duration-150 hover:scale-[1.02] hover:border-amber-300/60 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
            >
              <Music className="h-4 w-4" />
              <span>{isReplaying ? 'Đang phát...' : 'Nghe Giai Điệu'}</span>
            </button>

            <button
              type="button"
              onClick={onReplayLevel}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-indigo-400/30 bg-[#171C47] px-4 py-2.5 text-sm font-semibold text-slate-200 transition-transform duration-150 hover:scale-[1.02] hover:border-indigo-300/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Chơi Lại</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface LevelSelectModalProps {
  levels: ConstellationLevel[];
  currentLevelIndex: number;
  completedIds: Set<number>;
  onSelectLevel: (index: number) => void;
  onClose: () => void;
}

const CHAPTERS = [
  { id: 0, label: '1–40', title: 'Khởi Nguyên', start: 0, end: 40 },
  { id: 1, label: '41–80', title: 'Ngân Hà', start: 40, end: 80 },
  { id: 2, label: '81–120', title: 'Giao Hưởng', start: 80, end: 120 },
  { id: 3, label: '121–160', title: 'Ma Trận', start: 120, end: 160 },
  { id: 4, label: '161–200', title: 'Thiên Hà', start: 160, end: 200 },
];

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  levels,
  currentLevelIndex,
  completedIds,
  onSelectLevel,
  onClose,
}) => {
  const [activeChapter, setActiveChapter] = useState<number>(() =>
    Math.min(CHAPTERS.length - 1, Math.floor(currentLevelIndex / 40))
  );

  const chapter = CHAPTERS[activeChapter] ?? CHAPTERS[0];
  const visibleLevels = levels.slice(chapter.start, chapter.end);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#040511]/80 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-select-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-2xl border border-indigo-400/25 bg-[#0E1230] shadow-[0_24px_70px_rgba(0,0,0,0.7)]">
        <div className="flex items-center justify-between border-b border-indigo-400/15 px-6 py-4">
          <div>
            <h2 id="level-select-title" className="font-display text-xl font-bold text-white">
              Chọn Chòm Sao
            </h2>
            <p className="text-xs text-slate-400 tabular-nums">
              Đã chinh phục {completedIds.size}/{levels.length} chòm sao
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/20 bg-[#151A42] text-slate-300 hover:border-amber-300/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            aria-label="Đóng danh sách màn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 5 Chapter Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-indigo-400/15 px-6 py-2.5">
          {CHAPTERS.map((ch) => {
            const active = activeChapter === ch.id;
            const chDone = levels
              .slice(ch.start, ch.end)
              .filter((l) => completedIds.has(l.id)).length;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChapter(ch.id)}
                className={`flex shrink-0 flex-col items-start rounded-lg px-3 py-1.5 text-left transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-amber-400/20 text-amber-200'
                    : 'bg-[#13173D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="font-display text-xs font-semibold tabular-nums">
                  Màn {ch.label}
                </span>
                <span className="text-[11px] opacity-80 tabular-nums">
                  {ch.title} · {chDone}/40
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 overflow-y-auto p-6 sm:grid-cols-3">
          {visibleLevels.map((lvl, localIdx) => {
            const idx = chapter.start + localIdx;
            const isCurrent = idx === currentLevelIndex;
            const isDone = completedIds.has(lvl.id);

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onSelectLevel(idx)}
                className={`group flex flex-col items-start rounded-xl border p-3.5 text-left transition-transform duration-150 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  isCurrent
                    ? 'border-amber-400 bg-[#1B1F4E]'
                    : isDone
                      ? 'border-amber-400/30 bg-[#13183C] hover:border-amber-300/60'
                      : 'border-indigo-400/20 bg-[#111535] hover:border-indigo-300/45'
                }`}
              >
                <div className="mb-2 flex w-full items-center justify-between">
                  <span className="font-display text-xs font-semibold text-amber-300 tabular-nums">
                    Màn {lvl.id}
                  </span>
                  {isDone ? (
                    <Check className="h-4 w-4 text-amber-300" aria-label="Đã hoàn thành" />
                  ) : isCurrent ? (
                    <Play className="h-3.5 w-3.5 text-indigo-300" aria-label="Đang chọn" />
                  ) : null}
                </div>

                {/* Mini SVG preview of constellation */}
                <div className="my-1 flex h-20 w-full items-center justify-center rounded-lg bg-[#080A1E]">
                  <svg viewBox="0 0 100 100" className="h-16 w-16" aria-hidden="true">
                    {lvl.edges.map(([a, b], edgeIdx) => {
                      const sa = lvl.stars[a];
                      const sb = lvl.stars[b];
                      return (
                        <line
                          key={edgeIdx}
                          x1={sa.x * 84 + 8}
                          y1={sa.y * 84 + 8}
                          x2={sb.x * 84 + 8}
                          y2={sb.y * 84 + 8}
                          stroke={isDone ? 'rgba(253,224,71,0.55)' : 'rgba(139,92,246,0.55)'}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                      );
                    })}
                    {lvl.stars.map((s, sIdx) => (
                      <circle
                        key={sIdx}
                        cx={s.x * 84 + 8}
                        cy={s.y * 84 + 8}
                        r="2.8"
                        fill={isDone ? '#FDE047' : '#F8FAFC'}
                      />
                    ))}
                  </svg>
                </div>

                <div className="mt-1.5 w-full truncate font-display text-sm font-semibold text-white">
                  {lvl.name}
                </div>
                <div className="text-xs text-slate-400 tabular-nums">
                  {lvl.stars.length} sao · {lvl.difficulty}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export type BgmSource = 'ambient' | 'youtube';

interface SettingsModalProps {
  instrument: InstrumentType;
  scale: ScaleType;
  bgmEnabled: boolean;
  bgmVolume: number;
  bgmSource: BgmSource;
  onChangeInstrument: (inst: InstrumentType) => void;
  onChangeScale: (scale: ScaleType) => void;
  onToggleBgm: (enabled: boolean) => void;
  onChangeBgmVolume: (volume: number) => void;
  onChangeBgmSource: (source: BgmSource) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  instrument,
  scale,
  bgmEnabled,
  bgmVolume,
  bgmSource,
  onChangeInstrument,
  onChangeScale,
  onToggleBgm,
  onChangeBgmVolume,
  onChangeBgmSource,
  onClose,
}) => {
  const instruments: { id: InstrumentType; label: string; desc: string }[] = [
    { id: 'tranh', label: 'Đàn Tranh', desc: 'Tiếng gảy thanh thoát, ngân vang' },
    { id: 'harp', label: 'Đàn Hạc', desc: 'Âm thanh ấm áp, êm dịu' },
    { id: 'celesta', label: 'Đàn Chuông', desc: 'Trong trẻo như pha lê' },
  ];

  const scales: { id: ScaleType; label: string; desc: string }[] = [
    { id: 'diatonic', label: 'Đô - Rê - Mi (7 nốt)', desc: 'Đô · Rê · Mi · Fa · Sol · La · Si · Đô₂...' },
    { id: 'pentatonic', label: 'Ngũ Cung (5 nốt)', desc: 'Đô · Rê · Mi · Sol · La · Đô₂...' },
  ];

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#040511]/80 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-md flex-col rounded-2xl border border-indigo-400/25 bg-[#0E1230] shadow-[0_24px_70px_rgba(0,0,0,0.7)]">
        <div className="flex items-center justify-between border-b border-indigo-400/15 px-6 py-4">
          <h2 id="settings-title" className="font-display text-xl font-bold text-white">
            Âm Thanh & Nhạc Nền
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/20 bg-[#151A42] text-slate-300 hover:border-amber-300/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            aria-label="Đóng cài đặt"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto px-6 py-5">
          {/* Background Music Section */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">
                Nhạc nền Không Gian Vũ Trụ
              </span>
              <button
                type="button"
                onClick={() => onToggleBgm(!bgmEnabled)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  bgmEnabled
                    ? 'bg-amber-400/20 text-amber-200'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {bgmEnabled ? 'Đang bật' : 'Đã tắt'}
              </button>
            </div>

            {bgmEnabled && (
              <div className="space-y-3">
                <div className="grid gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeBgmSource('ambient')}
                    className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left transition-colors ${
                      bgmSource === 'ambient'
                        ? 'border-amber-400 bg-amber-400/15 text-white'
                        : 'border-indigo-400/20 bg-[#13173D] text-slate-300 hover:border-indigo-300/45'
                    }`}
                  >
                    <div>
                      <div className="font-display text-sm font-semibold">Không Gian Vũ Trụ (Tích hợp)</div>
                      <div className="text-xs text-slate-400">Hòa âm vũ trụ êm dịu, đồng bộ Đô - Rê - Mi</div>
                    </div>
                    {bgmSource === 'ambient' && <Check className="h-4 w-4 shrink-0 text-amber-300" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => onChangeBgmSource('youtube')}
                    className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left transition-colors ${
                      bgmSource === 'youtube'
                        ? 'border-amber-400 bg-amber-400/15 text-white'
                        : 'border-indigo-400/20 bg-[#13173D] text-slate-300 hover:border-indigo-300/45'
                    }`}
                  >
                    <div>
                      <div className="font-display text-sm font-semibold">Phát từ YouTube (Space Ambient)</div>
                      <div className="text-xs text-slate-400">Link gCWaRhNUvfc · Trình phát thu gọn</div>
                    </div>
                    {bgmSource === 'youtube' && <Check className="h-4 w-4 shrink-0 text-amber-300" />}
                  </button>
                </div>

                {bgmSource === 'ambient' && (
                  <div className="flex items-center gap-3 px-1">
                    <span className="text-xs text-slate-400 whitespace-nowrap">Âm lượng nền</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(bgmVolume * 100)}
                      onChange={(e) => onChangeBgmVolume(Number(e.target.value) / 100)}
                      className="h-1.5 flex-1 cursor-pointer accent-amber-400"
                      aria-label="Âm lượng nhạc nền"
                    />
                    <span className="w-9 text-right text-xs font-medium text-amber-200 tabular-nums">
                      {Math.round(bgmVolume * 100)}%
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Instrument Section */}
          <div>
            <div className="mb-2 text-xs font-semibold text-slate-300">
              Chọn loại tiếng đàn
            </div>
            <div className="grid gap-2">
              {instruments.map((item) => {
                const active = instrument === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeInstrument(item.id)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-400/15 text-white'
                        : 'border-indigo-400/20 bg-[#13173D] text-slate-300 hover:border-indigo-300/45'
                    }`}
                  >
                    <div>
                      <div className="font-display text-sm font-semibold">{item.label}</div>
                      <div className="text-xs text-slate-400">{item.desc}</div>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0 text-amber-300" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scale Section */}
          <div>
            <div className="mb-2 text-xs font-semibold text-slate-300">
              Âm giai theo số sao đang sáng
            </div>
            <div className="grid gap-2">
              {scales.map((item) => {
                const active = scale === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeScale(item.id)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-400/15 text-white'
                        : 'border-indigo-400/20 bg-[#13173D] text-slate-300 hover:border-indigo-300/45'
                    }`}
                  >
                    <div>
                      <div className="font-display text-sm font-semibold">{item.label}</div>
                      <div className="text-xs text-slate-400">{item.desc}</div>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0 text-amber-300" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-t border-indigo-400/15 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-amber-400 px-5 py-2.5 font-display text-sm font-bold text-[#07091A] transition-transform duration-150 hover:scale-[1.02] hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
};
