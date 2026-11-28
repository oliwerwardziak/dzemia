import { useMemo, useState } from 'react';
import { Music, Plus, Repeat, Sparkles, Square, Play } from 'lucide-react';
import { getCategoryTheme } from '../data/categoryColors';
import { CuePlaylistItem, SOUND_EFFECTS, SoundEffect } from '../data/sounds';

type TransitionPhase = 'auto' | 'start' | 'act1_2' | 'act2_3' | 'act3_4' | 'act4_5' | 'finale';

interface TransitionPreset {
  id: Exclude<TransitionPhase, 'auto'>;
  shortLabel: string;
  heading: string;
  subtitle: string;
  picks: Array<{ soundId: string; reason: string }>;
}

const TRANSITION_PRESETS: TransitionPreset[] = [
  {
    id: 'start',
    shortLabel: 'Start',
    heading: 'Start i wejście do Aktu I',
    subtitle: 'Gdy publiczność siada lub otwiera się kurtyna do półmroku z Aniołem i Diabłem.',
    picks: [
      {
        soundId: 'music-transition-gentle',
        reason: 'Spokojna harfa i pozytywka przed wierszem na start.',
      },
      {
        soundId: 'music-dark-continuous',
        reason: 'Nastrojowe tło półmroku, gdy Anioł i Diabeł siadają przy stoliku.',
      },
      {
        soundId: 'music-heaven-continuous',
        reason: 'Delikatne anielskie tło pod zapowiedź Narratora 1.',
      },
    ],
  },
  {
    id: 'act1_2',
    shortLabel: 'I → II',
    heading: 'Zmiana sceny: Akt I → Akt II',
    subtitle: 'Po ucieczce Diabła — przygotowanie drogi Maryi i Józefa do Betlejem.',
    picks: [
      {
        soundId: 'music-interlude-continuous',
        reason: 'Ciepłe, spokojne przejście podczas ustawiania sceny w Betlejem.',
      },
      {
        soundId: 'music-transition-gentle',
        reason: 'Łagodna pozytywka na wyjście Anioła i wejście Świętej Rodziny.',
      },
      {
        soundId: 'music-lullaby-continuous',
        reason: 'Cicha melodia kolędowa przy przygotowaniu żłóbka w garażu.',
      },
    ],
  },
  {
    id: 'act2_3',
    shortLabel: 'II → III',
    heading: 'Zmiana sceny: Akt II → Akt III',
    subtitle: 'Przejście od żłóbka do komediowej sceny z telefonem Króla Jana i kawą z Lidla.',
    picks: [
      {
        soundId: 'music-transition-cheerful',
        reason: 'Żywa, pogodna melodia pasująca do lekkiego, współczesnego Aktu III.',
      },
      {
        soundId: 'music-interlude-continuous',
        reason: 'Uniwersalny przerywnik na przestawienie rekwizytów na scenie.',
      },
      {
        soundId: 'carol-silent-night',
        reason: 'Spokojne wybrzmienie po narodzinach przed dzwonkiem telefonu.',
      },
    ],
  },
  {
    id: 'act3_4',
    shortLabel: 'III → IV',
    heading: 'Zmiana sceny: Akt III → Akt IV',
    subtitle: 'Józef wychodzi do Lidla — wchodzą Pasterze z grona pedagogicznego.',
    picks: [
      {
        soundId: 'carol-przybiezeli',
        reason: 'Skoczna kolęda „Przybieżeli do Betlejem” na wejście Pasterzy-Nauczycieli.',
      },
      {
        soundId: 'music-pastoral-continuous',
        reason: 'Cicha pasterska melodia, gdy Nauczyciel geografii sprawdza mapę.',
      },
      {
        soundId: 'music-transition-cheerful',
        reason: 'Lekki, radosny podkład na czas ustawienia grupy Pasterzy.',
      },
    ],
  },
  {
    id: 'act4_5',
    shortLabel: 'IV → V',
    heading: 'Zmiana sceny: Akt IV → Akt V',
    subtitle: 'Po pokłonie Pasterzy — zapowiedź wizyty dumnego Króla Jana.',
    picks: [
      {
        soundId: 'music-caravan-continuous',
        reason: 'Dostojny rytm podróży zapowiadający przyjazd Króla Jana.',
      },
      {
        soundId: 'music-transition-cheerful',
        reason: 'Żywy podkład na wjazd rekwizytów i reklamówki z Lidla.',
      },
      {
        soundId: 'music-pastoral-continuous',
        reason: 'Spokojne wyciszenie przed odgłosem zajeżdżającego Royal Taxi.',
      },
    ],
  },
  {
    id: 'finale',
    shortLabel: 'Finał',
    heading: 'Przejście do Finału i Ukłonów',
    subtitle: 'Pożegnanie gości w stajence, wspólna kolęda i wyjście całej obsady.',
    picks: [
      {
        soundId: 'music-heaven-continuous',
        reason: 'Ciepłe tło przed słowami Anioła: „To nie była bajka Disneya!”.',
      },
      {
        soundId: 'carol-god-is-born',
        reason: 'Uroczyste wyjście wszystkich aktorów na przód sceny.',
      },
      {
        soundId: 'music-finale-continuous',
        reason: 'Podniosła muzyka na ukłony, opłatek i podziękowania.',
      },
    ],
  },
];

const ALL_TRANSITION_MUSIC_IDS = [
  'music-transition-gentle',
  'music-interlude-continuous',
  'music-transition-cheerful',
  'carol-przybiezeli',
  'music-lullaby-continuous',
  'music-pastoral-continuous',
  'music-caravan-continuous',
  'music-heaven-continuous',
  'music-dark-continuous',
  'music-finale-continuous',
  'carol-silent-night',
  'carol-god-is-born',
  'carol-gore-gwiazda',
];

const soundById = new Map<string, SoundEffect>(SOUND_EFFECTS.map((s) => [s.id, s]));

function detectPhaseFromCue(item?: CuePlaylistItem | null): Exclude<TransitionPhase, 'auto'> {
  const label = (item?.sceneLabel ?? '').toLowerCase();
  if (label.includes('akt v') || label.includes('finał') || label.includes('koniec')) return 'finale';
  if (label.includes('akt iv → akt v') || label.includes('akt iv')) return 'act4_5';
  if (label.includes('akt iii → akt iv') || label.includes('akt iii')) return 'act3_4';
  if (label.includes('akt ii → akt iii') || label.includes('akt ii')) return 'act2_3';
  if (label.includes('akt i → akt ii') || label.includes('akt i')) return 'act1_2';
  return 'start';
}

interface SceneTransitionPanelProps {
  currentCue: { item: CuePlaylistItem; sound: SoundEffect; index: number } | null;
  playingSoundIds: Set<string>;
  onPlayTransitionMusic: (sound: SoundEffect) => void;
  onStopSound: (soundId: string) => void;
  onAddToCue: (soundId: string, sceneLabel?: string, scriptHint?: string) => void;
}

export function SceneTransitionPanel({
  currentCue,
  playingSoundIds,
  onPlayTransitionMusic,
  onStopSound,
  onAddToCue,
}: SceneTransitionPanelProps) {
  const [selectedPhase, setSelectedPhase] = useState<TransitionPhase>('auto');

  const resolvedPhase = useMemo(
    () => (selectedPhase === 'auto' ? detectPhaseFromCue(currentCue?.item) : selectedPhase),
    [currentCue?.item, selectedPhase]
  );

  const activePreset = useMemo(
    () => TRANSITION_PRESETS.find((p) => p.id === resolvedPhase) ?? TRANSITION_PRESETS[0],
    [resolvedPhase]
  );

  const recommendedIds = useMemo(
    () => new Set(activePreset.picks.map((p) => p.soundId)),
    [activePreset]
  );

  const remainingTracks = useMemo(
    () =>
      ALL_TRANSITION_MUSIC_IDS.filter((id) => !recommendedIds.has(id))
        .map((id) => soundById.get(id))
        .filter((s): s is SoundEffect => Boolean(s)),
    [recommendedIds]
  );

  return (
    <aside
      aria-label="Muzyka na zmianę sceny"
      className="w-full lg:w-[292px] xl:w-[324px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1420] p-4 sm:p-5 flex flex-col gap-4"
    >
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Music className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>Muzyka na zmianę sceny</span>
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <Repeat className="h-3 w-3" />
            <span>Pętla</span>
          </span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Podpowiedzi podkładu, gdy aktorzy zmieniają dekoracje. Gra ciągle aż do zatrzymania.
        </p>
      </div>

      {/* Phase / Act selector */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span>Przejście w scenariuszu</span>
          {selectedPhase === 'auto' && currentCue && (
            <span className="font-mono text-fuchsia-600 dark:text-fuchsia-400 truncate max-w-[140px]">
              Auto · Scena {String(currentCue.index + 1).padStart(2, '0')}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setSelectedPhase('auto')}
            className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
              selectedPhase === 'auto'
                ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            Auto
          </button>
          {TRANSITION_PRESETS.map((preset) => {
            const isActive =
              selectedPhase === preset.id || (selectedPhase === 'auto' && resolvedPhase === preset.id);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedPhase(preset.id)}
                className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                  selectedPhase === preset.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : isActive
                      ? 'border border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recommended Now Box */}
      <div className="rounded-lg border border-emerald-500/30 bg-gradient-to-br from-emerald-50/80 via-white to-cyan-50/70 dark:from-emerald-950/25 dark:via-[#131A26] dark:to-cyan-950/20 p-3 space-y-2.5">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>{activePreset.heading}</span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            {activePreset.subtitle}
          </p>
        </div>

        <div className="space-y-2">
          {activePreset.picks.map(({ soundId, reason }) => {
            const sound = soundById.get(soundId);
            if (!sound) return null;
            const isPlaying = playingSoundIds.has(sound.id);
            const theme = getCategoryTheme(sound.category);

            return (
              <div
                key={sound.id}
                className={`rounded-md border p-2.5 transition-colors ${
                  isPlaying
                    ? theme.cardPlaying
                    : 'border-slate-200/90 dark:border-slate-700/80 bg-white/90 dark:bg-[#0E1420]/90'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${theme.dot} shrink-0`} />
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        #{String(sound.number).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate">
                        {sound.title.replace(' (ciągła)', '')}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      {reason}
                    </p>
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => (isPlaying ? onStopSound(sound.id) : onPlayTransitionMusic(sound))}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 min-h-[38px] text-xs font-semibold transition-colors ${
                      isPlaying
                        ? theme.playBtnPlaying
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>Wycisz tło</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" />
                        <span>Graj w tle</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAddToCue(sound.id, `Zmiana sceny · ${activePreset.shortLabel}`, reason)
                    }
                    title="Dodaj do kolejki scen"
                    className="inline-flex items-center justify-center rounded-md border border-slate-200 dark:border-slate-700 px-2.5 min-h-[38px] text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-violet-500 hover:text-violet-600 dark:hover:text-violet-300 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* All remaining transition & carol tracks */}
      <div className="space-y-2 flex-1 min-h-0 flex flex-col">
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          Pozostałe melodie na przejścia ({remainingTracks.length})
        </div>
        <div className="space-y-1.5 overflow-y-auto pr-0.5 max-h-[360px] lg:max-h-none">
          {remainingTracks.map((sound) => {
            const isPlaying = playingSoundIds.has(sound.id);
            const theme = getCategoryTheme(sound.category);

            return (
              <div
                key={sound.id}
                className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-2 transition-colors ${
                  isPlaying
                    ? theme.cardPlaying
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#131A26]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${theme.dot} shrink-0`} />
                    <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                      {sound.title.replace(' (ciągła)', '')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => (isPlaying ? onStopSound(sound.id) : onPlayTransitionMusic(sound))}
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 min-h-[32px] text-[11px] font-semibold transition-colors ${
                      isPlaying
                        ? theme.playBtnPlaying
                        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" />
                        <span>Graj</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAddToCue(sound.id, 'Zmiana sceny · Melodia w tle', sound.stageCue)
                    }
                    title="Dodaj do kolejki"
                    className="inline-flex items-center justify-center rounded border border-slate-200 dark:border-slate-700 p-1.5 min-h-[32px] min-w-[32px] text-slate-500 hover:border-violet-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-300"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
