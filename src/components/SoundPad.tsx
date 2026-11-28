import { ListPlus, Play, Repeat, Square, Star } from 'lucide-react';
import { getCategoryTheme } from '../data/categoryColors';
import { SOUND_CATEGORIES, SoundEffect } from '../data/sounds';

interface SoundPadProps {
  sound: SoundEffect;
  isPlaying: boolean;
  isLoopActive: boolean;
  isFavorite: boolean;
  inCueCount: number;
  progress: number; // 0..1
  elapsedSec: number;
  onTrigger: (sound: SoundEffect, loop: boolean) => void;
  onStopSound: (soundId: string) => void;
  onToggleLoop: (sound: SoundEffect) => void;
  onToggleFavorite: (soundId: string) => void;
  onAddToCue: (soundId: string) => void;
}

const categoryMap = new Map(SOUND_CATEGORIES.map((c) => [c.id, c.shortLabel]));

function formatElapsed(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function SoundPad({
  sound,
  isPlaying,
  isLoopActive,
  isFavorite,
  inCueCount,
  progress,
  elapsedSec,
  onTrigger,
  onStopSound,
  onToggleLoop,
  onToggleFavorite,
  onAddToCue,
}: SoundPadProps) {
  const categoryName = categoryMap.get(sound.category) ?? sound.category;
  const paddedNumber = String(sound.number).padStart(2, '0');
  const effectiveLoop = Boolean(sound.continuous || isLoopActive);
  const theme = getCategoryTheme(sound.category);

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-lg border transition-colors duration-150 ${
        isPlaying
          ? theme.cardPlaying
          : `border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131A26] ${theme.cardBorderHover}`
      }`}
    >
      {/* Primary clickable trigger area */}
      <button
        type="button"
        onClick={() => {
          if (isPlaying) {
            onStopSound(sound.id);
          } else {
            onTrigger(sound, effectiveLoop);
          }
        }}
        className={`flex flex-1 flex-col items-start p-4 text-left focus-visible:outline-none focus-visible:ring-2 ${theme.ringFocus} rounded-t-lg`}
        aria-label={isPlaying ? `Zatrzymaj ${sound.title}` : `Odtwórz ${sound.title}`}
      >
        <div className="mb-2 flex w-full items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className={`font-mono font-semibold tabular-nums ${theme.textAccent}`}>
              {paddedNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{categoryName}</span>
            <span aria-hidden="true">·</span>
            {sound.continuous ? (
              <span className={`font-medium shrink-0 ${theme.textAccent}`}>
                {isPlaying ? `Gra ${formatElapsed(elapsedSec)}` : 'Gra aż zatrzymasz'}
              </span>
            ) : (
              <span className="font-mono tabular-nums shrink-0">
                {isPlaying && effectiveLoop ? `Pętla ${formatElapsed(elapsedSec)}` : `${sound.durationSec.toFixed(1)}s`}
              </span>
            )}
          </div>

          {sound.shortcut && (
            <kbd className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              [{sound.shortcut}]
            </kbd>
          )}
        </div>

        <h3 className="text-[15px] font-semibold leading-snug text-slate-900 dark:text-slate-100">
          {sound.title}
        </h3>

        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
          {sound.stageCue}
        </p>
      </button>

      {/* Bottom action bar */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 px-4 py-2.5">
        <button
          type="button"
          onClick={() => {
            if (isPlaying) {
              onStopSound(sound.id);
            } else {
              onTrigger(sound, effectiveLoop);
            }
          }}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 min-h-[36px] px-3 py-1 rounded-md transition-colors ${
            isPlaying
              ? theme.playBtnPlaying
              : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          {isPlaying ? (
            <>
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>{effectiveLoop ? 'Zatrzymaj muzykę' : 'Zatrzymaj'}</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{sound.continuous ? 'Puść w tle' : 'Odtwórz'}</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {sound.loopable && !sound.continuous && (
            <button
              type="button"
              onClick={() => onToggleLoop(sound)}
              title="Odtwarzanie w pętli (gra dopóki nie zatrzymasz)"
              aria-pressed={isLoopActive}
              className={`inline-flex items-center gap-1 rounded px-2 py-1.5 min-h-[36px] text-xs font-medium transition-colors whitespace-nowrap ${
                isLoopActive
                  ? theme.loopBtnActive
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Pętla</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onAddToCue(sound.id)}
            title="Dodaj do kolejki scenariusza"
            className="inline-flex items-center gap-1 rounded px-2 py-1.5 min-h-[36px] text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors whitespace-nowrap"
          >
            <ListPlus className="h-3.5 w-3.5" />
            {inCueCount > 0 && (
              <span className={`font-mono text-[11px] font-semibold tabular-nums ${theme.cueBadge}`}>
                {inCueCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(sound.id)}
            title={isFavorite ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
            aria-pressed={isFavorite}
            className={`rounded p-2 min-h-[36px] min-w-[36px] flex items-center justify-center transition-colors ${
              isFavorite
                ? 'text-pink-500 hover:bg-pink-500/10'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Compositor-friendly playback progress bar */}
      {isPlaying && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-0 left-0 right-0 h-1 overflow-hidden rounded-b-lg ${theme.progressTrack}`}
        >
          <div
            className={`h-full w-full origin-left ${theme.progressBar} transition-transform duration-100 ease-linear`}
            style={{ transform: `scaleX(${effectiveLoop ? 1 : Math.min(1, Math.max(0.05, progress))})` }}
          />
        </div>
      )}
    </article>
  );
}
