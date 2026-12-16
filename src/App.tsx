/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  InstrumentType,
  NoteInfo,
  ScaleType,
  getNoteForLitCount,
  harpSynth,
} from './audio/harpSynth';
import { HudOverlay } from './components/HudOverlay';
import {
  BgmSource,
  LevelCompleteModal,
  LevelSelectModal,
  SettingsModal,
} from './components/Modals';
import { StarBurstEvent, StarCanvas } from './components/StarCanvas';
import { TitleScreen } from './components/TitleScreen';
import { LEVELS, computeNextHint, edgeKey } from './data/levels';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'LEVEL_COMPLETE';

const STORAGE_COMPLETED_KEY = 'hoa_am_tinh_tu_completed_v1';
const STORAGE_PREFS_KEY = 'hoa_am_tinh_tu_prefs_v1';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [levelIndex, setLevelIndex] = useState<number>(0);
  const [path, setPath] = useState<number[]>([]);
  const [hintEdge, setHintEdge] = useState<{ fromStar: number; toStar: number } | null>(null);
  const [releasedEarlyNotice, setReleasedEarlyNotice] = useState<boolean>(false);

  const [instrument, setInstrument] = useState<InstrumentType>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { instrument?: InstrumentType };
        if (parsed.instrument === 'tranh' || parsed.instrument === 'harp' || parsed.instrument === 'celesta') {
          return parsed.instrument;
        }
      }
    } catch {
      // ignore storage errors
    }
    return 'tranh';
  });

  const [scale, setScale] = useState<ScaleType>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { scale?: ScaleType };
        if (parsed.scale === 'diatonic' || parsed.scale === 'pentatonic') {
          return parsed.scale;
        }
      }
    } catch {
      // ignore storage errors
    }
    return 'diatonic';
  });

  const [bgmEnabled, setBgmEnabled] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { bgmEnabled?: boolean };
        if (typeof parsed.bgmEnabled === 'boolean') return parsed.bgmEnabled;
      }
    } catch {
      // ignore storage errors
    }
    return true;
  });

  const [bgmVolume, setBgmVolume] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { bgmVolume?: number };
        if (typeof parsed.bgmVolume === 'number') {
          return Math.max(0, Math.min(1, parsed.bgmVolume));
        }
      }
    } catch {
      // ignore storage errors
    }
    return 0.45;
  });

  const [bgmSource, setBgmSource] = useState<BgmSource>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { bgmSource?: BgmSource };
        if (parsed.bgmSource === 'ambient' || parsed.bgmSource === 'youtube') {
          return parsed.bgmSource;
        }
      }
    } catch {
      // ignore storage errors
    }
    return 'ambient';
  });

  const [muted, setMuted] = useState<boolean>(false);
  const [showLevelSelect, setShowLevelSelect] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  const [completedIds, setCompletedIds] = useState<Set<number>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COMPLETED_KEY);
      if (raw) {
        const arr = JSON.parse(raw) as number[];
        return new Set(arr);
      }
    } catch {
      // ignore storage errors
    }
    return new Set();
  });

  const [lastEvent, setLastEvent] = useState<StarBurstEvent | null>(null);
  const [currentNote, setCurrentNote] = useState<NoteInfo | null>(null);
  const [pulseStarIndex, setPulseStarIndex] = useState<number | null>(null);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);

  const eventIdRef = useRef<number>(1);
  const timersRef = useRef<number[]>([]);
  const noticeTimerRef = useRef<number | null>(null);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearScheduledTimers();
  }, [clearScheduledTimers]);

  // Persist completed levels
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(Array.from(completedIds)));
    } catch {
      // ignore storage errors
    }
  }, [completedIds]);

  // Persist instrument, scale, and BGM preferences
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_PREFS_KEY,
        JSON.stringify({ instrument, scale, bgmEnabled, bgmVolume, bgmSource })
      );
    } catch {
      // ignore storage errors
    }
  }, [instrument, scale, bgmEnabled, bgmVolume, bgmSource]);

  // Sync background music engine with user settings
  useEffect(() => {
    harpSynth.setBgmVolume(bgmVolume);
    harpSynth.setBgmEnabled(bgmEnabled && bgmSource === 'ambient');
  }, [bgmEnabled, bgmVolume, bgmSource]);

  const currentLevel = LEVELS[levelIndex];
  const titleDemoLevel = LEVELS[2];
  const titleDemoPath = useMemo(() => [9, 0, 1], []);

  const litStarsSet = useMemo(() => new Set(path), [path]);
  const litStarsCount = litStarsSet.size;
  const litEdgesCount = useMemo(() => {
    const used = new Set<string>();
    for (let i = 0; i < path.length - 1; i++) {
      used.add(edgeKey(path[i], path[i + 1]));
    }
    return used.size;
  }, [path]);

  const isCompleted = litEdgesCount >= currentLevel.edges.length || gameState === 'LEVEL_COMPLETE';

  // Order in which stars first became lit (1..n) for accurate melody replay
  const litStarOrder = useMemo(() => {
    const order: number[] = [];
    const seen = new Set<number>();
    for (const starIdx of path) {
      if (!seen.has(starIdx)) {
        seen.add(starIdx);
        order.push(starIdx);
      }
    }
    return order;
  }, [path]);

  const resetCurrentLevel = useCallback(() => {
    clearScheduledTimers();
    setIsReplaying(false);
    setPulseStarIndex(null);
    setPath([]);
    setHintEdge(null);
    setReleasedEarlyNotice(false);
    setCurrentNote(null);
  }, [clearScheduledTimers]);

  const loadLevel = useCallback(
    (idx: number) => {
      clearScheduledTimers();
      setIsReplaying(false);
      setPulseStarIndex(null);
      setLevelIndex(idx);
      setPath([]);
      setHintEdge(null);
      setReleasedEarlyNotice(false);
      setCurrentNote(null);
      setShowLevelSelect(false);
      setGameState('PLAYING');
    },
    [clearScheduledTimers]
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      harpSynth.setMuted(next);
      return next;
    });
  }, []);

  const handleStartPath = useCallback(
    (starIndex: number) => {
      harpSynth.unlock();
      setHintEdge(null);
      setReleasedEarlyNotice(false);
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
        noticeTimerRef.current = null;
      }
      setPath([starIndex]);

      // 1 ngôi sao đang sáng -> phát nốt Đô (n = 1)
      const note = harpSynth.playNoteForLitCount(1, instrument, scale);
      setCurrentNote(note);
      setLastEvent({
        id: eventIdRef.current++,
        starIndex,
        label: `♪ 1 · ${note.octaveLabel}`,
        isNewStar: true,
      });
    },
    [instrument, scale]
  );

  const handleConnectStar = useCallback(
    (starIndex: number) => {
      harpSynth.unlock();
      setHintEdge(null);

      setPath((prevPath) => {
        if (prevPath.length === 0) return prevPath;
        const prevLit = new Set(prevPath);
        const wasAlreadyLit = prevLit.has(starIndex);
        const nextPath = [...prevPath, starIndex];

        if (!wasAlreadyLit) {
          const newLitCount = prevLit.size + 1;
          const note = harpSynth.playNoteForLitCount(newLitCount, instrument, scale);
          setCurrentNote(note);
          setLastEvent({
            id: eventIdRef.current++,
            starIndex,
            label: `♪ ${newLitCount} · ${note.octaveLabel}`,
            isNewStar: true,
          });
        } else {
          harpSynth.playEdgeShimmer(prevLit.size, scale);
          setLastEvent({
            id: eventIdRef.current++,
            starIndex,
            label: '',
            isNewStar: false,
          });
        }

        const usedEdges = new Set<string>();
        for (let i = 0; i < nextPath.length - 1; i++) {
          usedEdges.add(edgeKey(nextPath[i], nextPath[i + 1]));
        }

        if (usedEdges.size >= currentLevel.edges.length) {
          setCompletedIds((prev) => {
            const next = new Set(prev);
            next.add(currentLevel.id);
            return next;
          });

          const t = window.setTimeout(() => {
            harpSynth.playLevelCompleteChord(instrument);
            setGameState('LEVEL_COMPLETE');
          }, 420);
          timersRef.current.push(t);
        }

        return nextPath;
      });
    },
    [currentLevel.edges.length, currentLevel.id, instrument, scale]
  );

  const handleUndoStep = useCallback(() => {
    setHintEdge(null);
    setPath((prev) => {
      if (prev.length === 0) return prev;
      harpSynth.playUndoTone();
      const next = prev.slice(0, -1);
      const nextLitCount = new Set(next).size;
      setCurrentNote(nextLitCount > 0 ? getNoteForLitCount(nextLitCount, scale) : null);
      return next;
    });
  }, [scale]);

  // One-line rule: releasing pointer before completing the whole shape turns all stars off
  const handleReleaseIncomplete = useCallback(() => {
    setPath((prev) => {
      if (prev.length > 1) {
        harpSynth.playUndoTone();
        setReleasedEarlyNotice(true);
        if (noticeTimerRef.current !== null) {
          window.clearTimeout(noticeTimerRef.current);
        }
        noticeTimerRef.current = window.setTimeout(() => {
          setReleasedEarlyNotice(false);
          noticeTimerRef.current = null;
        }, 2200);
      }
      return [];
    });
    setCurrentNote(null);
  }, []);

  const handleHint = useCallback(() => {
    const result = computeNextHint(currentLevel, path);
    if (!result || 'needsUndo' in result) {
      setHintEdge({
        fromStar: currentLevel.solutionPath[0],
        toStar: currentLevel.solutionPath[1],
      });
      return;
    }
    setHintEdge(result);
  }, [currentLevel, path]);

  const handleReplayMelody = useCallback(() => {
    if (isReplaying || litStarOrder.length === 0) return;
    clearScheduledTimers();
    harpSynth.unlock();
    setIsReplaying(true);

    litStarOrder.forEach((starIdx, i) => {
      const litNum = i + 1;
      const delayMs = i * 260;
      const t = window.setTimeout(() => {
        const note = harpSynth.playNoteForLitCount(litNum, instrument, scale);
        setCurrentNote(note);
        setPulseStarIndex(starIdx);
        setLastEvent({
          id: eventIdRef.current++,
          starIndex: starIdx,
          label: `♪ ${litNum} · ${note.octaveLabel}`,
          isNewStar: true,
        });
      }, delayMs);
      timersRef.current.push(t);
    });

    const endTimer = window.setTimeout(() => {
      setPulseStarIndex(null);
      setIsReplaying(false);
    }, litStarOrder.length * 260 + 350);
    timersRef.current.push(endTimer);
  }, [clearScheduledTimers, instrument, isReplaying, litStarOrder, scale]);

  const handleNextLevel = useCallback(() => {
    const nextIdx = (levelIndex + 1) % LEVELS.length;
    loadLevel(nextIdx);
  }, [levelIndex, loadLevel]);

  const handleChangeInstrument = useCallback(
    (inst: InstrumentType) => {
      setInstrument(inst);
      harpSynth.unlock();
      const previewCount = Math.max(1, litStarsCount || 3);
      harpSynth.playNoteForLitCount(previewCount, inst, scale);
    },
    [litStarsCount, scale]
  );

  const handleChangeScale = useCallback(
    (nextScale: ScaleType) => {
      setScale(nextScale);
      harpSynth.unlock();
      harpSynth.playNoteForLitCount(1, instrument, nextScale, 0);
      harpSynth.playNoteForLitCount(2, instrument, nextScale, 0.16);
      harpSynth.playNoteForLitCount(3, instrument, nextScale, 0.32);
    },
    [instrument]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSettings) {
          setShowSettings(false);
          return;
        }
        if (showLevelSelect) {
          setShowLevelSelect(false);
          return;
        }
        return;
      }

      if (showSettings || showLevelSelect) return;

      if (gameState === 'TITLE_MENU') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          harpSynth.unlock();
          setGameState('PLAYING');
        } else if (e.key.toLowerCase() === 'm') {
          handleToggleMute();
        }
        return;
      }

      if (gameState === 'PLAYING') {
        const key = e.key.toLowerCase();
        if (key === 'r') {
          e.preventDefault();
          resetCurrentLevel();
        } else if (key === 'h') {
          e.preventDefault();
          handleHint();
        } else if (key === 'm') {
          e.preventDefault();
          handleToggleMute();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    gameState,
    handleHint,
    handleToggleMute,
    resetCurrentLevel,
    showLevelSelect,
    showSettings,
  ]);

  const activeCanvasLevel = gameState === 'TITLE_MENU' ? titleDemoLevel : currentLevel;
  const activeCanvasPath = gameState === 'TITLE_MENU' ? titleDemoPath : path;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#07091A]">
      {/* Isolated 60fps Canvas Layer */}
      <StarCanvas
        level={activeCanvasLevel}
        path={activeCanvasPath}
        hintEdge={gameState === 'PLAYING' ? hintEdge : null}
        pulseStarIndex={pulseStarIndex}
        lastEvent={lastEvent}
        interactive={gameState === 'PLAYING' && !showLevelSelect && !showSettings}
        isCompleted={isCompleted}
        isTitleDemo={gameState === 'TITLE_MENU'}
        onStartPath={handleStartPath}
        onConnectStar={handleConnectStar}
        onUndoStep={handleUndoStep}
        onReleaseIncomplete={handleReleaseIncomplete}
      />

      {/* Title Screen */}
      {gameState === 'TITLE_MENU' && (
        <TitleScreen
          onStart={() => {
            harpSynth.unlock();
            setGameState('PLAYING');
          }}
          onOpenLevels={() => setShowLevelSelect(true)}
          completedCount={completedIds.size}
          totalLevels={LEVELS.length}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Playing / Level Complete HUD */}
      {gameState !== 'TITLE_MENU' && (
        <HudOverlay
          level={currentLevel}
          totalLevels={LEVELS.length}
          litStarsCount={litStarsCount}
          litEdgesCount={litEdgesCount}
          currentNote={currentNote}
          scale={scale}
          muted={muted}
          releasedEarlyNotice={releasedEarlyNotice}
          onHint={handleHint}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setShowSettings(true)}
          onOpenLevels={() => setShowLevelSelect(true)}
        />
      )}

      {/* Level Complete Modal */}
      {gameState === 'LEVEL_COMPLETE' && !showLevelSelect && !showSettings && (
        <LevelCompleteModal
          level={currentLevel}
          hasNextLevel={levelIndex < LEVELS.length - 1}
          isReplaying={isReplaying}
          onReplayMelody={handleReplayMelody}
          onNextLevel={handleNextLevel}
          onReplayLevel={() => {
            resetCurrentLevel();
            setGameState('PLAYING');
          }}
        />
      )}

      {/* Level Select Modal */}
      {showLevelSelect && (
        <LevelSelectModal
          levels={LEVELS}
          currentLevelIndex={levelIndex}
          completedIds={completedIds}
          onSelectLevel={loadLevel}
          onClose={() => setShowLevelSelect(false)}
        />
      )}

      {/* Optional YouTube Space Ambient mini-player (active only when user selects YouTube source) */}
      {bgmEnabled && bgmSource === 'youtube' && !muted && gameState !== 'TITLE_MENU' && (
        <div className="fixed right-4 bottom-20 z-20 overflow-hidden rounded-xl border border-indigo-400/30 bg-[#0B0E26] shadow-lg sm:right-6">
          <iframe
            width="210"
            height="118"
            src="https://www.youtube-nocookie.com/embed/gCWaRhNUvfc?autoplay=1&loop=1&playlist=gCWaRhNUvfc"
            title="Space Ambient Music"
            allow="autoplay; encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin"
            className="block border-0"
          />
        </div>
      )}

      {/* Sound & Instrument Settings Modal */}
      {showSettings && (
        <SettingsModal
          instrument={instrument}
          scale={scale}
          bgmEnabled={bgmEnabled}
          bgmVolume={bgmVolume}
          bgmSource={bgmSource}
          onChangeInstrument={handleChangeInstrument}
          onChangeScale={handleChangeScale}
          onToggleBgm={(enabled) => {
            harpSynth.unlock();
            setBgmEnabled(enabled);
          }}
          onChangeBgmVolume={setBgmVolume}
          onChangeBgmSource={(source) => {
            harpSynth.unlock();
            setBgmSource(source);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </main>
  );
}
