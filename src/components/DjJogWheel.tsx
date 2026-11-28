import { PointerEvent, useEffect, useRef, useState } from 'react';
import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { DeckId, audioEngine } from '../audio/audioEngine';

interface DjJogWheelProps {
  deckId: DeckId;
  trackLabel: string;
  isPlaying: boolean;
  tempo: number;
  onTogglePlay: () => void;
  onChangeTempo: (nextTempo: number) => void;
}

export function DjJogWheel({
  deckId,
  trackLabel,
  isPlaying,
  tempo,
  onTogglePlay,
  onChangeTempo,
}: DjJogWheelProps) {
  const isDeckA = deckId === 'A';
  const [angleDeg, setAngleDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const lastAngleRef = useRef<number | null>(null);
  const draggingRef = useRef(false);

  // Continuous platter rotation while playing (unless user is actively holding/scratching the platter)
  useEffect(() => {
    if (!isPlaying || isDragging) return;
    let rafId = 0;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      // ~33.3 RPM vinyl feel (~200 deg/sec scaled by tempo)
      setAngleDeg((prev) => (prev + dt * 165 * tempo) % 360);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, isDragging, tempo]);

  const computePointerAngleDeg = (clientX: number, clientY: number): number | null => {
    const el = wheelRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const angle = computePointerAngleDeg(e.clientX, e.clientY);
    lastAngleRef.current = angle;
    draggingRef.current = true;
    setIsDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const angle = computePointerAngleDeg(e.clientX, e.clientY);
    if (angle === null || lastAngleRef.current === null) {
      lastAngleRef.current = angle;
      return;
    }

    let delta = angle - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngleRef.current = angle;

    if (Math.abs(delta) > 0.25) {
      setAngleDeg((prev) => (prev + delta + 360) % 360);
      // Convert degrees to angular velocity for realistic vinyl scratch & pitch bend
      audioEngine.triggerJogScratch(deckId, delta * 0.08);
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) {
      draggingRef.current = false;
      setIsDragging(false);
      lastAngleRef.current = null;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const ringBorder = isDeckA
    ? isPlaying || isDragging
      ? 'border-cyan-400 shadow-[0_0_28px_rgba(6,182,212,0.35)]'
      : 'border-cyan-500/40'
    : isPlaying || isDragging
      ? 'border-fuchsia-400 shadow-[0_0_28px_rgba(217,70,239,0.35)]'
      : 'border-fuchsia-500/40';

  const badgeColor = isDeckA
    ? 'text-cyan-600 dark:text-cyan-400'
    : 'text-fuchsia-600 dark:text-fuchsia-400';

  const activeGradientBtn = isDeckA
    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700'
    : 'bg-gradient-to-r from-fuchsia-500 to-rose-600 text-white hover:from-fuchsia-600 hover:to-rose-700';

  const markerGlow = isDeckA
    ? 'bg-gradient-to-b from-cyan-300 via-cyan-400 to-blue-500 shadow-[0_0_12px_rgba(34,211,238,0.9)]'
    : 'bg-gradient-to-b from-pink-300 via-fuchsia-400 to-rose-500 shadow-[0_0_12px_rgba(232,121,249,0.9)]';

  const ledDotColor = isDeckA ? 'bg-cyan-400' : 'bg-fuchsia-400';

  return (
    <div
      className={`flex flex-col items-center rounded-xl border p-4 sm:p-5 transition-colors ${
        isPlaying
          ? isDeckA
            ? 'border-cyan-500/60 bg-cyan-50/40 dark:border-cyan-500/50 dark:bg-[#0D1A26]'
            : 'border-fuchsia-500/60 bg-fuchsia-50/40 dark:border-fuchsia-500/50 dark:bg-[#1C1224]'
          : 'border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-[#0B0F17]'
      }`}
    >
      {/* Deck header */}
      <div className="mb-3 flex w-full items-center justify-between gap-2">
        <div className="min-w-0">
          <div className={`font-display text-sm font-bold tracking-tight ${badgeColor}`}>
            Koło Jog · Deck {deckId}
          </div>
          <div className="truncate text-xs text-slate-500 dark:text-slate-400">
            {trackLabel}
          </div>
        </div>
        <span className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${badgeColor}`}>
          {tempo.toFixed(2)}x
        </span>
      </div>

      {/* Interactive Touch Jog Platter */}
      <div
        ref={wheelRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="slider"
        aria-label={`Koło DJ dla odtwarzacza ${deckId}`}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(angleDeg)}
        tabIndex={0}
        className={`relative flex h-52 w-52 sm:h-60 sm:w-60 items-center justify-center rounded-full border-4 bg-slate-900 touch-none select-none cursor-grab active:cursor-grabbing transition-shadow ${ringBorder}`}
      >
        {/* Outer LED tick ring */}
        {Array.from({ length: 24 }).map((_, i) => {
          const deg = i * 15;
          const lit = isPlaying || isDragging ? i % 2 === 0 : i % 4 === 0;
          return (
            <div
              key={i}
              aria-hidden="true"
              style={{ transform: `rotate(${deg}deg)` }}
              className="pointer-events-none absolute inset-1.5 flex justify-center"
            >
              <span
                className={`h-1.5 w-1 rounded-full ${
                  lit ? ledDotColor : 'bg-slate-700'
                }`}
              />
            </div>
          );
        })}

        {/* Rotating Vinyl Platter & Grooves */}
        <div
          style={{ transform: `rotate(${angleDeg}deg)` }}
          className="pointer-events-none relative flex h-40 w-40 sm:h-48 sm:w-48 items-center justify-center rounded-full bg-gradient-to-br from-slate-800 via-slate-950 to-slate-900 border border-slate-700/80 shadow-inner"
        >
          {/* Vinyl groove rings */}
          <div className="absolute inset-3 rounded-full border border-slate-700/45" />
          <div className="absolute inset-6 rounded-full border border-slate-700/35" />
          <div className="absolute inset-9 rounded-full border border-slate-700/25" />

          {/* Bright rotating cue line so spin is clearly visible */}
          <div className={`absolute top-1.5 h-10 w-1.5 rounded-full ${markerGlow}`} />
          <div className="absolute bottom-2.5 h-4 w-1 rounded-full bg-slate-500/70" />
        </div>

        {/* Stationary Center OLED Display Hub */}
        <div className="pointer-events-none absolute flex h-20 w-20 sm:h-24 sm:w-24 flex-col items-center justify-center rounded-full border-2 border-slate-700 bg-slate-950/95 text-center shadow-lg">
          <span className={`font-display text-xs font-bold ${isDeckA ? 'text-cyan-400' : 'text-fuchsia-400'}`}>
            DECK {deckId}
          </span>
          <span className="font-mono text-sm font-semibold tabular-nums text-white mt-0.5">
            {tempo.toFixed(2)}x
          </span>
          <span className="text-[10px] font-medium text-slate-400 mt-0.5">
            {isDragging ? 'SCRATCH' : isPlaying ? 'GRA' : 'PAUZA'}
          </span>
        </div>
      </div>

      {/* Tablet-friendly Touch Controls under the Jog Wheel */}
      <div className="mt-4 flex w-full items-center justify-between gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 min-h-[46px] text-sm font-semibold transition-all whitespace-nowrap ${
            isPlaying
              ? activeGradientBtn
              : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4 fill-current" />
              <span>Pauza {deckId}</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>Graj {deckId}</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onChangeTempo(Math.max(0.75, Number((tempo - 0.03).toFixed(2))))}
            title="Zwolnij tempo"
            className="flex h-[46px] w-[46px] items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A26] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onChangeTempo(1.0)}
            title="Tempo 1.00x"
            className="flex h-[46px] px-2.5 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A26] font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChangeTempo(Math.min(1.25, Number((tempo + 0.03).toFixed(2))))}
            title="Przyspiesz tempo"
            className="flex h-[46px] w-[46px] items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A26] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
