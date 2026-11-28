import { ArrowDown, ArrowUp, Play, RotateCcw, SkipForward, Square, Trash2 } from 'lucide-react';
import { getCategoryTheme } from '../data/categoryColors';
import { CuePlaylistItem, SCRIPT_CUE_PLAYLIST, SOUND_EFFECTS, SoundEffect } from '../data/sounds';

interface CuePlaylistViewProps {
  cueItems: CuePlaylistItem[];
  currentCueIndex: number;
  playingSoundIds: Set<string>;
  onPlayCueAt: (index: number) => void;
  onStopSound: (soundId: string) => void;
  onNextCue: () => void;
  onMoveCue: (index: number, direction: -1 | 1) => void;
  onRemoveCue: (index: number) => void;
  onClearCues: () => void;
  onResetDefaultCues: () => void;
  onBackToBoard: () => void;
}

const soundById = new Map<string, SoundEffect>(SOUND_EFFECTS.map((s) => [s.id, s]));

export function CuePlaylistView({
  cueItems,
  currentCueIndex,
  playingSoundIds,
  onPlayCueAt,
  onStopSound,
  onNextCue,
  onMoveCue,
  onRemoveCue,
  onClearCues,
  onResetDefaultCues,
  onBackToBoard,
}: CuePlaylistViewProps) {
  const validCues = cueItems
    .map((item, idx) => ({ item, idx, sound: soundById.get(item.soundId) }))
    .filter((entry): entry is { item: CuePlaylistItem; idx: number; sound: SoundEffect } => Boolean(entry.sound));

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Kolejka scenariusza jasełek
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Gotowa lista scen ułożona dokładnie według Twojego scenariusza (Akt I–V i Finał). Naciśnij Enter lub „Następny efekt”, aby wyzwalać kolejne dźwięki na żywo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNextCue}
            disabled={validCues.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:from-violet-700 hover:via-fuchsia-700 hover:to-pink-700 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-sm whitespace-nowrap"
          >
            <SkipForward className="h-4 w-4" />
            <span>Następny efekt [Enter]</span>
          </button>

          <button
            type="button"
            onClick={onResetDefaultCues}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A26] px-3 py-2.5 min-h-[44px] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-cyan-500" />
            <span>Scenariusz z pliku ({SCRIPT_CUE_PLAYLIST.length})</span>
          </button>

          {validCues.length > 0 && (
            <button
              type="button"
              onClick={onClearCues}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A26] px-3 py-2.5 min-h-[44px] text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Wyczyść</span>
            </button>
          )}
        </div>
      </div>

      {validCues.length === 0 ? (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A26] p-10 text-center">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Kolejka scen jest pusta
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Dodaj wybrane efekty z głównej tablicy przyciskiem „+” na karcie lub wczytaj gotową kolejność ułożoną na podstawie Twojego scenariusza PDF.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onResetDefaultCues}
              className="rounded-lg bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-violet-700 hover:via-fuchsia-700 hover:to-pink-700 transition-all"
            >
              Wczytaj kolejkę ze scenariusza ({SCRIPT_CUE_PLAYLIST.length} scen)
            </button>
            <button
              type="button"
              onClick={onBackToBoard}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Wróć do tablicy dźwięków
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A26]">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {validCues.map(({ item, idx, sound }) => {
              const isCurrent = idx === currentCueIndex;
              const isPlaying = playingSoundIds.has(sound.id);
              const theme = getCategoryTheme(sound.category);

              return (
                <div
                  key={`${sound.id}-${idx}`}
                  className={`flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between transition-colors ${
                    isCurrent
                      ? 'bg-gradient-to-r from-violet-50/90 via-fuchsia-50/60 to-cyan-50/60 dark:from-violet-950/35 dark:via-fuchsia-950/25 dark:to-cyan-950/25'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-1 flex items-center gap-2 shrink-0">
                      <span className={`h-2.5 w-2.5 rounded-full ${theme.dot}`} aria-hidden="true" />
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isCurrent ? 'text-fuchsia-600 dark:text-fuchsia-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        Scena {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="min-w-0">
                      {item.sceneLabel && (
                        <div className={`text-xs font-semibold mb-0.5 ${theme.textAccent}`}>
                          {item.sceneLabel}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {sound.title}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          #{String(sound.number).padStart(2, '0')} · {sound.durationSec.toFixed(1)}s
                        </span>
                        {isCurrent && (
                          <span className="text-xs font-semibold text-fuchsia-600 dark:text-fuchsia-400">
                            · Następny w kolejce
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {item.scriptHint ?? sound.stageCue}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => (isPlaying ? onStopSound(sound.id) : onPlayCueAt(idx))}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 min-h-[40px] text-xs font-semibold whitespace-nowrap transition-colors ${
                        isPlaying
                          ? theme.playBtnPlaying
                          : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-current" />
                          <span>Zatrzymaj</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Odtwórz</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onMoveCue(idx, -1)}
                      disabled={idx === 0}
                      title="Przesuń wyżej"
                      className="rounded-md p-2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onMoveCue(idx, 1)}
                      disabled={idx === validCues.length - 1}
                      title="Przesuń niżej"
                      className="rounded-md p-2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveCue(idx)}
                      title="Usuń z kolejki"
                      className="rounded-md p-2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
