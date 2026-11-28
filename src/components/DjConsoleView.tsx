import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Disc3, Music, Pause, Play, RotateCcw, Upload } from 'lucide-react';
import {
  DeckId,
  DjInstrument,
  DjPercussionId,
  audioEngine,
} from '../audio/audioEngine';
import { SOUND_EFFECTS, SoundEffect } from '../data/sounds';
import { DjJogWheel } from './DjJogWheel';

interface DeckUiState {
  selectedTrackId: string;
  customFileName: string | null;
  customBuffer: AudioBuffer | null;
  isPlaying: boolean;
  volume: number;
  tempo: number;
  eqLow: number;
  eqMid: number;
  eqHigh: number;
}

interface PianoKey {
  note: string;
  freq: number;
  isBlack: boolean;
  keyHint: string;
  keyCode: string;
  whiteIndex: number; // position along white keys for black key placement
}

const PIANO_KEYS: PianoKey[] = [
  { note: 'C4', freq: 261.63, isBlack: false, keyHint: 'A', keyCode: 'KeyA', whiteIndex: 0 },
  { note: 'C#4', freq: 277.18, isBlack: true, keyHint: 'W', keyCode: 'KeyW', whiteIndex: 0 },
  { note: 'D4', freq: 293.66, isBlack: false, keyHint: 'S', keyCode: 'KeyS', whiteIndex: 1 },
  { note: 'D#4', freq: 311.13, isBlack: true, keyHint: 'E', keyCode: 'KeyE', whiteIndex: 1 },
  { note: 'E4', freq: 329.63, isBlack: false, keyHint: 'D', keyCode: 'KeyD', whiteIndex: 2 },
  { note: 'F4', freq: 349.23, isBlack: false, keyHint: 'F', keyCode: 'KeyF', whiteIndex: 3 },
  { note: 'F#4', freq: 369.99, isBlack: true, keyHint: 'T', keyCode: 'KeyT', whiteIndex: 3 },
  { note: 'G4', freq: 392.0, isBlack: false, keyHint: 'G', keyCode: 'KeyG', whiteIndex: 4 },
  { note: 'G#4', freq: 415.3, isBlack: true, keyHint: 'Y', keyCode: 'KeyY', whiteIndex: 4 },
  { note: 'A4', freq: 440.0, isBlack: false, keyHint: 'H', keyCode: 'KeyH', whiteIndex: 5 },
  { note: 'A#4', freq: 466.16, isBlack: true, keyHint: 'U', keyCode: 'KeyU', whiteIndex: 5 },
  { note: 'B4', freq: 493.88, isBlack: false, keyHint: 'J', keyCode: 'KeyJ', whiteIndex: 6 },
  { note: 'C5', freq: 523.25, isBlack: false, keyHint: 'K', keyCode: 'KeyK', whiteIndex: 7 },
  { note: 'C#5', freq: 554.37, isBlack: true, keyHint: 'O', keyCode: 'KeyO', whiteIndex: 7 },
  { note: 'D5', freq: 587.33, isBlack: false, keyHint: 'L', keyCode: 'KeyL', whiteIndex: 8 },
  { note: 'D#5', freq: 622.25, isBlack: true, keyHint: 'P', keyCode: 'KeyP', whiteIndex: 8 },
  { note: 'E5', freq: 659.25, isBlack: false, keyHint: ';', keyCode: 'Semicolon', whiteIndex: 9 },
  { note: 'F5', freq: 698.46, isBlack: false, keyHint: "'", keyCode: 'Quote', whiteIndex: 10 },
];

const INSTRUMENTS: Array<{ id: DjInstrument; label: string; activeClass: string }> = [
  { id: 'bells', label: 'Dzwonki / Pozytywka', activeClass: 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white' },
  { id: 'harp', label: 'Harfa', activeClass: 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white' },
  { id: 'organ', label: 'Organy kościelne', activeClass: 'bg-gradient-to-r from-violet-600 to-purple-600 text-white' },
  { id: 'flute', label: 'Flet pasterski', activeClass: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white' },
  { id: 'brass', label: 'Trąbka / Fanfara', activeClass: 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white' },
  { id: 'strings', label: 'Smyczki / Chór', activeClass: 'bg-gradient-to-r from-rose-500 to-pink-600 text-white' },
];

const DRUM_PADS: Array<{
  id: DjPercussionId;
  label: string;
  keyHint: string;
  keyCode: string;
  idleClass: string;
  hitClass: string;
}> = [
  {
    id: 'kick',
    label: 'Kocioł / Bęben',
    keyHint: '1',
    keyCode: 'Digit1',
    idleClass: 'border-rose-300/70 dark:border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/25 text-rose-900 dark:text-rose-200 hover:border-rose-500',
    hitClass: 'scale-[0.96] border-rose-400 bg-rose-600 text-white shadow-md shadow-rose-500/30',
  },
  {
    id: 'snare',
    label: 'Werbel',
    keyHint: '2',
    keyCode: 'Digit2',
    idleClass: 'border-cyan-300/70 dark:border-cyan-500/40 bg-cyan-50/70 dark:bg-cyan-950/25 text-cyan-900 dark:text-cyan-200 hover:border-cyan-500',
    hitClass: 'scale-[0.96] border-cyan-400 bg-cyan-600 text-white shadow-md shadow-cyan-500/30',
  },
  {
    id: 'hihat',
    label: 'Talerz',
    keyHint: '3',
    keyCode: 'Digit3',
    idleClass: 'border-violet-300/70 dark:border-violet-500/40 bg-violet-50/70 dark:bg-violet-950/25 text-violet-900 dark:text-violet-200 hover:border-violet-500',
    hitClass: 'scale-[0.96] border-violet-400 bg-violet-600 text-white shadow-md shadow-violet-500/30',
  },
  {
    id: 'sleigh',
    label: 'Janczary (sanie)',
    keyHint: '4',
    keyCode: 'Digit4',
    idleClass: 'border-emerald-300/70 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200 hover:border-emerald-500',
    hitClass: 'scale-[0.96] border-emerald-400 bg-emerald-600 text-white shadow-md shadow-emerald-500/30',
  },
  {
    id: 'clap',
    label: 'Klaśnięcie',
    keyHint: '5',
    keyCode: 'Digit5',
    idleClass: 'border-fuchsia-300/70 dark:border-fuchsia-500/40 bg-fuchsia-50/70 dark:bg-fuchsia-950/25 text-fuchsia-900 dark:text-fuchsia-200 hover:border-fuchsia-500',
    hitClass: 'scale-[0.96] border-fuchsia-400 bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/30',
  },
  {
    id: 'triangle',
    label: 'Trójkąt',
    keyHint: '6',
    keyCode: 'Digit6',
    idleClass: 'border-sky-300/70 dark:border-sky-500/40 bg-sky-50/70 dark:bg-sky-950/25 text-sky-900 dark:text-sky-200 hover:border-sky-500',
    hitClass: 'scale-[0.96] border-sky-400 bg-sky-500 text-white shadow-md shadow-sky-500/30',
  },
  {
    id: 'gong',
    label: 'Gong',
    keyHint: '7',
    keyCode: 'Digit7',
    idleClass: 'border-indigo-300/70 dark:border-indigo-500/40 bg-indigo-50/70 dark:bg-indigo-950/25 text-indigo-900 dark:text-indigo-200 hover:border-indigo-500',
    hitClass: 'scale-[0.96] border-indigo-400 bg-indigo-600 text-white shadow-md shadow-indigo-500/30',
  },
  {
    id: 'fanfare_hit',
    label: 'Akord Fanfary',
    keyHint: '8',
    keyCode: 'Digit8',
    idleClass: 'border-pink-300/70 dark:border-pink-500/40 bg-pink-50/70 dark:bg-pink-950/25 text-pink-900 dark:text-pink-200 hover:border-pink-500',
    hitClass: 'scale-[0.96] border-pink-400 bg-pink-600 text-white shadow-md shadow-pink-500/30',
  },
];

const SEQUENCER_LANES: Array<{
  id: DjPercussionId;
  label: string;
  activeClass: string;
  cursorClass: string;
}> = [
  { id: 'kick', label: 'Kocioł', activeClass: 'border-rose-600 bg-rose-500/85', cursorClass: 'border-rose-300 bg-rose-500' },
  { id: 'snare', label: 'Werbel', activeClass: 'border-cyan-600 bg-cyan-500/85', cursorClass: 'border-cyan-300 bg-cyan-500' },
  { id: 'sleigh', label: 'Janczary', activeClass: 'border-emerald-600 bg-emerald-500/85', cursorClass: 'border-emerald-300 bg-emerald-500' },
  { id: 'hihat', label: 'Talerz', activeClass: 'border-violet-600 bg-violet-500/85', cursorClass: 'border-violet-300 bg-violet-500' },
];

const DEFAULT_PATTERN: Record<DjPercussionId, boolean[]> = {
  kick: [true, false, false, false, true, false, false, false],
  snare: [false, false, true, false, false, false, true, false],
  sleigh: [true, true, true, true, true, true, true, true],
  hihat: [false, true, false, true, false, true, false, true],
  clap: Array(8).fill(false),
  triangle: Array(8).fill(false),
  gong: Array(8).fill(false),
  fanfare_hit: Array(8).fill(false),
};

export function DjConsoleView() {
  const continuousTracks = useMemo(
    () => SOUND_EFFECTS.filter((s) => s.continuous || s.loopable),
    []
  );

  const [decks, setDecks] = useState<Record<DeckId, DeckUiState>>({
    A: {
      selectedTrackId: continuousTracks[0]?.id ?? 'music-heaven-continuous',
      customFileName: null,
      customBuffer: null,
      isPlaying: false,
      volume: 85,
      tempo: 1.0,
      eqLow: 0,
      eqMid: 0,
      eqHigh: 0,
    },
    B: {
      selectedTrackId: continuousTracks[2]?.id ?? 'music-dark-continuous',
      customFileName: null,
      customBuffer: null,
      isPlaying: false,
      volume: 85,
      tempo: 1.0,
      eqLow: 0,
      eqMid: 0,
      eqHigh: 0,
    },
  });

  const [crossfader, setCrossfader] = useState(0); // -100 to 100
  const [instrument, setInstrument] = useState<DjInstrument>('bells');
  const [pressedNotes, setPressedNotes] = useState<Set<string>>(() => new Set());
  const [activeDrumPads, setActiveDrumPads] = useState<Set<DjPercussionId>>(() => new Set());
  const drumTimersRef = useRef<Partial<Record<DjPercussionId, number>>>({});

  // 8-step beat sequencer
  const [bpm, setBpm] = useState(96);
  const [beatPlaying, setBeatPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [pattern, setPattern] = useState<Record<string, boolean[]>>(() => ({
    kick: [...DEFAULT_PATTERN.kick],
    snare: [...DEFAULT_PATTERN.snare],
    sleigh: [...DEFAULT_PATTERN.sleigh],
    hihat: [...DEFAULT_PATTERN.hihat],
  }));

  const patternRef = useRef(pattern);
  patternRef.current = pattern;

  const trackById = useMemo(
    () => new Map<string, SoundEffect>(continuousTracks.map((t) => [t.id, t])),
    [continuousTracks]
  );

  useEffect(() => {
    return () => {
      audioEngine.stopDeck('A');
      audioEngine.stopDeck('B');
      PIANO_KEYS.forEach((k) => audioEngine.stopLiveNote(k.note));
      Object.values(drumTimersRef.current).forEach((id) => {
        if (id !== undefined) window.clearTimeout(id);
      });
    };
  }, []);

  // Sequencer clock
  useEffect(() => {
    if (!beatPlaying) return;
    const stepMs = (60 / bpm / 2) * 1000;
    let step = 0;

    const tick = () => {
      const p = patternRef.current;
      SEQUENCER_LANES.forEach((lane) => {
        if (p[lane.id]?.[step]) {
          audioEngine.playDjPercussion(lane.id);
        }
      });
      setCurrentStep(step);
      step = (step + 1) % 8;
    };

    tick();
    const id = window.setInterval(tick, stepMs);
    return () => window.clearInterval(id);
  }, [beatPlaying, bpm]);

  const handleNoteDown = useCallback(
    (key: PianoKey) => {
      setPressedNotes((prev) => {
        if (prev.has(key.note)) return prev;
        const next = new Set(prev);
        next.add(key.note);
        return next;
      });
      audioEngine.startLiveNote(key.note, instrument, key.freq);
    },
    [instrument]
  );

  const handleNoteUp = useCallback((key: PianoKey) => {
    setPressedNotes((prev) => {
      if (!prev.has(key.note)) return prev;
      const next = new Set(prev);
      next.delete(key.note);
      return next;
    });
    audioEngine.stopLiveNote(key.note);
  }, []);

  const triggerPad = useCallback((padId: DjPercussionId) => {
    audioEngine.playDjPercussion(padId);
    setActiveDrumPads((prev) => {
      const next = new Set(prev);
      next.add(padId);
      return next;
    });
    const prevTimer = drumTimersRef.current[padId];
    if (prevTimer !== undefined) {
      window.clearTimeout(prevTimer);
    }
    drumTimersRef.current[padId] = window.setTimeout(() => {
      setActiveDrumPads((curr) => {
        if (!curr.has(padId)) return curr;
        const next = new Set(curr);
        next.delete(padId);
        return next;
      });
    }, 150);
  }, []);

  // Computer keyboard support for playing melodies live (A-L, W-P) and rhythm pads (1-8)
  useEffect(() => {
    const keyMap = new Map(PIANO_KEYS.map((k) => [k.keyCode, k]));
    const padKeyMap = new Map(DRUM_PADS.map((p) => [p.keyCode, p.id]));

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'SELECT' ||
        target?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      if (e.repeat) return;
      const matchedPad = padKeyMap.get(e.code);
      if (matchedPad) {
        e.preventDefault();
        triggerPad(matchedPad);
        return;
      }
      const matched = keyMap.get(e.code);
      if (matched) {
        e.preventDefault();
        handleNoteDown(matched);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const matched = keyMap.get(e.code);
      if (matched) {
        handleNoteUp(matched);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleNoteDown, handleNoteUp, triggerPad]);

  const toggleDeckPlay = (deckId: DeckId) => {
    const state = decks[deckId];
    if (state.isPlaying) {
      audioEngine.stopDeck(deckId);
      setDecks((prev) => ({ ...prev, [deckId]: { ...prev[deckId], isPlaying: false } }));
      return;
    }

    if (state.customBuffer) {
      audioEngine.startDeck(deckId, { sourceType: 'file', buffer: state.customBuffer });
      setDecks((prev) => ({ ...prev, [deckId]: { ...prev[deckId], isPlaying: true } }));
      return;
    }

    const track = trackById.get(state.selectedTrackId);
    if (!track) return;
    audioEngine.startDeck(deckId, {
      sourceType: 'synth',
      synthId: track.synthId,
      durationSec: track.durationSec,
    });
    setDecks((prev) => ({ ...prev, [deckId]: { ...prev[deckId], isPlaying: true } }));
  };

  const handleSelectDeckTrack = (deckId: DeckId, trackId: string) => {
    const wasPlaying = decks[deckId].isPlaying;
    setDecks((prev) => ({
      ...prev,
      [deckId]: {
        ...prev[deckId],
        selectedTrackId: trackId,
        customFileName: null,
        customBuffer: null,
      },
    }));
    if (wasPlaying) {
      const track = trackById.get(trackId);
      if (track) {
        audioEngine.startDeck(deckId, {
          sourceType: 'synth',
          synthId: track.synthId,
          durationSec: track.durationSec,
        });
      }
    }
  };

  const handleUploadFile = async (deckId: DeckId, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await audioEngine.decodeAudioFile(file);
      const wasPlaying = decks[deckId].isPlaying;
      setDecks((prev) => ({
        ...prev,
        [deckId]: {
          ...prev[deckId],
          customFileName: file.name,
          customBuffer: buffer,
        },
      }));
      if (wasPlaying) {
        audioEngine.startDeck(deckId, { sourceType: 'file', buffer });
      }
    } catch {
      // ignore unsupported audio file
    }
    e.target.value = '';
  };

  const updateDeckVolume = (deckId: DeckId, volume: number) => {
    setDecks((prev) => ({ ...prev, [deckId]: { ...prev[deckId], volume } }));
    audioEngine.setDeckVolume(deckId, volume / 100);
  };

  const updateDeckTempo = (deckId: DeckId, tempo: number) => {
    setDecks((prev) => ({ ...prev, [deckId]: { ...prev[deckId], tempo } }));
    audioEngine.setDeckTempo(deckId, tempo);
  };

  const updateDeckEq = (deckId: DeckId, band: 'low' | 'mid' | 'high', val: number) => {
    setDecks((prev) => ({
      ...prev,
      [deckId]: {
        ...prev[deckId],
        eqLow: band === 'low' ? val : prev[deckId].eqLow,
        eqMid: band === 'mid' ? val : prev[deckId].eqMid,
        eqHigh: band === 'high' ? val : prev[deckId].eqHigh,
      },
    }));
    audioEngine.setDeckEq(deckId, band, val);
  };

  const resetDeckEq = (deckId: DeckId) => {
    setDecks((prev) => ({
      ...prev,
      [deckId]: { ...prev[deckId], eqLow: 0, eqMid: 0, eqHigh: 0, tempo: 1.0 },
    }));
    audioEngine.setDeckEq(deckId, 'low', 0);
    audioEngine.setDeckEq(deckId, 'mid', 0);
    audioEngine.setDeckEq(deckId, 'high', 0);
    audioEngine.setDeckTempo(deckId, 1.0);
  };

  const handleCrossfader = (val: number) => {
    setCrossfader(val);
    audioEngine.setCrossfader(val / 100);
  };

  const toggleStep = (laneId: DjPercussionId, stepIndex: number) => {
    setPattern((prev) => {
      const row = [...(prev[laneId] ?? Array(8).fill(false))];
      row[stepIndex] = !row[stepIndex];
      return { ...prev, [laneId]: row };
    });
  };

  const getDeckTrackLabel = (deckId: DeckId) => {
    const d = decks[deckId];
    if (d.customFileName) return d.customFileName;
    return trackById.get(d.selectedTrackId)?.title ?? 'Podkład muzyczny';
  };

  const whiteKeys = PIANO_KEYS.filter((k) => !k.isBlack);
  const blackKeys = PIANO_KEYS.filter((k) => k.isBlack);

  return (
    <section className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Konsola DJ — Miksuj i graj muzykę na żywo
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Łącz dwa podkłady lub własne pliki MP3/WAV płynnym suwakiem Crossfader, ustawiaj barwę EQ, graj melodie na klawiszach i kręć dwoma kołami Jog na dole ekranu.
        </p>
      </div>

      {/* Dual DJ Decks + Crossfader */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {(['A', 'B'] as DeckId[]).map((deckId) => {
          const d = decks[deckId];
          const isDeckA = deckId === 'A';
          const playingBorder = isDeckA
            ? 'border-cyan-500 bg-cyan-50/40 dark:border-cyan-500/70 dark:bg-[#0D1A26]'
            : 'border-fuchsia-500 bg-fuchsia-50/40 dark:border-fuchsia-500/70 dark:bg-[#1B1224]';
          const accentRange = isDeckA ? 'accent-cyan-500' : 'accent-fuchsia-500';
          const focusBorder = isDeckA ? 'focus:border-cyan-500' : 'focus:border-fuchsia-500';
          const playBtn = isDeckA
            ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700'
            : 'bg-gradient-to-r from-fuchsia-500 to-rose-600 text-white hover:from-fuchsia-600 hover:to-rose-700';

          return (
            <div
              key={deckId}
              className={`rounded-lg border p-4 sm:p-5 space-y-4 transition-colors ${
                d.isPlaying
                  ? playingBorder
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131A26]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Music className={`h-4 w-4 ${isDeckA ? 'text-cyan-500' : 'text-fuchsia-500'}`} />
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Odtwarzacz {deckId}
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    · {d.isPlaying ? 'Gra w pętli' : 'Zatrzymany'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => resetDeckEq(deckId)}
                  title="Resetuj korektor i tempo"
                  className="inline-flex items-center gap-1 rounded px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Track selector or MP3 upload */}
              <div className="flex flex-col gap-2 sm:flex-row">
                <select
                  value={d.customFileName ? '__custom__' : d.selectedTrackId}
                  onChange={(e) => {
                    if (e.target.value !== '__custom__') {
                      handleSelectDeckTrack(deckId, e.target.value);
                    }
                  }}
                  aria-label={`Wybierz ścieżkę dla Odtwarzacza ${deckId}`}
                  className={`flex-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 ${focusBorder} focus:outline-none`}
                >
                  {d.customFileName && (
                    <option value="__custom__">Plik: {d.customFileName}</option>
                  )}
                  {continuousTracks.map((t) => (
                    <option key={t.id} value={t.id}>
                      #{String(t.number).padStart(2, '0')} {t.title}
                    </option>
                  ))}
                </select>

                <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] px-3 py-2.5 min-h-[42px] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Własny plik MP3/WAV</span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => void handleUploadFile(deckId, e)}
                    className="sr-only"
                  />
                </label>
              </div>

              {/* Play / Volume / Tempo */}
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => toggleDeckPlay(deckId)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 min-h-[44px] text-xs font-semibold whitespace-nowrap transition-all ${
                    d.isPlaying
                      ? playBtn
                      : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
                  }`}
                >
                  {d.isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 fill-current" />
                      <span>Zatrzymaj {deckId}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Graj {deckId}</span>
                    </>
                  )}
                </button>

                <div className="flex-1 min-w-[130px]">
                  <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Głośność</span>
                    <span className="font-mono tabular-nums">{d.volume}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={d.volume}
                    onChange={(e) => updateDeckVolume(deckId, Number(e.target.value))}
                    className={`w-full ${accentRange} cursor-pointer`}
                  />
                </div>

                <div className="flex-1 min-w-[120px]">
                  <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Tempo</span>
                    <span className="font-mono tabular-nums">{d.tempo.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.75}
                    max={1.25}
                    step={0.01}
                    value={d.tempo}
                    onChange={(e) => updateDeckTempo(deckId, Number(e.target.value))}
                    className={`w-full ${accentRange} cursor-pointer`}
                  />
                </div>
              </div>

              {/* 3-Band EQ */}
              <div className="grid grid-cols-3 gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div>
                  <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Niskie (Bas)</span>
                    <span className="font-mono tabular-nums">{d.eqLow > 0 ? `+${d.eqLow}` : d.eqLow}</span>
                  </div>
                  <input
                    type="range"
                    min={-18}
                    max={12}
                    value={d.eqLow}
                    onChange={(e) => updateDeckEq(deckId, 'low', Number(e.target.value))}
                    className={`w-full ${accentRange} cursor-pointer`}
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Średnie</span>
                    <span className="font-mono tabular-nums">{d.eqMid > 0 ? `+${d.eqMid}` : d.eqMid}</span>
                  </div>
                  <input
                    type="range"
                    min={-18}
                    max={12}
                    value={d.eqMid}
                    onChange={(e) => updateDeckEq(deckId, 'mid', Number(e.target.value))}
                    className={`w-full ${accentRange} cursor-pointer`}
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Wysokie</span>
                    <span className="font-mono tabular-nums">{d.eqHigh > 0 ? `+${d.eqHigh}` : d.eqHigh}</span>
                  </div>
                  <input
                    type="range"
                    min={-18}
                    max={12}
                    value={d.eqHigh}
                    onChange={(e) => updateDeckEq(deckId, 'high', Number(e.target.value))}
                    className={`w-full ${accentRange} cursor-pointer`}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Playable Piano Keyboard */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A26] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Klawisze na żywo (dotyk, myszka lub klawiatura A–L, W–P)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Wybierz brzmienie i zagraj własną melodię kolędy lub akompaniament podczas przedstawienia.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {INSTRUMENTS.map((inst) => (
              <button
                key={inst.id}
                type="button"
                onClick={() => setInstrument(inst.id)}
                className={`rounded-md px-3 py-2 min-h-[38px] text-xs font-medium whitespace-nowrap transition-all ${
                  instrument === inst.id
                    ? inst.activeClass
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {inst.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Piano Keys */}
        <div className="relative overflow-x-auto pb-1 select-none">
          <div className="relative flex h-44 min-w-[620px] rounded-md border border-slate-300 dark:border-slate-700 overflow-hidden bg-slate-200 dark:bg-slate-900 touch-none">
            {whiteKeys.map((k, idx) => {
              const isDown = pressedNotes.has(k.note);
              const downColors = [
                'bg-cyan-400 text-slate-950',
                'bg-sky-400 text-slate-950',
                'bg-violet-400 text-white',
                'bg-fuchsia-400 text-white',
                'bg-pink-400 text-white',
                'bg-emerald-400 text-slate-950',
              ];
              return (
                <button
                  key={k.note}
                  type="button"
                  onPointerDown={() => handleNoteDown(k)}
                  onPointerUp={() => handleNoteUp(k)}
                  onPointerLeave={() => handleNoteUp(k)}
                  onPointerCancel={() => handleNoteUp(k)}
                  className={`relative flex-1 flex flex-col items-center justify-end pb-2.5 border-r last:border-r-0 border-slate-300 dark:border-slate-700 transition-colors ${
                    isDown
                      ? downColors[idx % downColors.length]
                      : 'bg-white hover:bg-slate-50 dark:bg-slate-100 dark:hover:bg-cyan-50 text-slate-700'
                  }`}
                >
                  <span className="font-mono text-[11px] font-semibold">{k.note}</span>
                  <span className="font-mono text-[10px] text-slate-400">[{k.keyHint}]</span>
                </button>
              );
            })}

            {blackKeys.map((k) => {
              const isDown = pressedNotes.has(k.note);
              const leftPct = ((k.whiteIndex + 0.68) / whiteKeys.length) * 100;
              const widthPct = (0.64 / whiteKeys.length) * 100;
              return (
                <button
                  key={k.note}
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    handleNoteDown(k);
                  }}
                  onPointerUp={() => handleNoteUp(k)}
                  onPointerLeave={() => handleNoteUp(k)}
                  onPointerCancel={() => handleNoteUp(k)}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  className={`absolute top-0 z-10 h-26 rounded-b-md border border-slate-900 flex flex-col items-center justify-end pb-2 transition-colors ${
                    isDown
                      ? 'bg-gradient-to-b from-fuchsia-500 to-violet-600 text-white'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <span className="font-mono text-[10px]">{k.keyHint}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Drum Pads + 8-Step Beat Sequencer */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* 8 Live Percussion Pads */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A26] p-4 sm:p-5 space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Pady rytmiczne na żywo (dotyk lub klawisze 1–8)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Uderzaj ręcznie podczas wejść postaci lub akompaniamentu.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {DRUM_PADS.map((pad) => {
              const isHit = activeDrumPads.has(pad.id);
              return (
                <button
                  key={pad.id}
                  type="button"
                  onPointerDown={() => triggerPad(pad.id)}
                  className={`relative min-h-[68px] rounded-lg border px-3 py-2 text-xs font-semibold transition-all duration-75 touch-none ${
                    isHit ? pad.hitClass : pad.idleClass
                  }`}
                >
                  <span
                    className={`absolute top-1.5 right-2 font-mono text-[10px] ${
                      isHit ? 'text-white/90' : 'opacity-65'
                    }`}
                  >
                    {pad.keyHint}
                  </span>
                  {pad.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 8-Step Beat Sequencer */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A26] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Automat rytmiczny w tle
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ułóż prosty rytm (8 kroków) i uruchom podczas gry na klawiszach.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {bpm} BPM
                </span>
                <input
                  type="range"
                  min={60}
                  max={145}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  aria-label="Tempo automatu rytmicznego"
                  className="w-20 accent-violet-500 cursor-pointer"
                />
              </div>
              <button
                type="button"
                onClick={() => setBeatPlaying((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 min-h-[40px] text-xs font-semibold whitespace-nowrap transition-all ${
                  beatPlaying
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700'
                    : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900'
                }`}
              >
                {beatPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>Stop rytmu</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Start rytmu</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {SEQUENCER_LANES.map((lane) => (
              <div key={lane.id} className="flex items-center gap-2">
                <span className="w-16 text-xs font-medium text-slate-600 dark:text-slate-400 shrink-0">
                  {lane.label}
                </span>
                <div className="grid flex-1 grid-cols-8 gap-1.5">
                  {Array.from({ length: 8 }).map((_, stepIdx) => {
                    const active = Boolean(pattern[lane.id]?.[stepIdx]);
                    const isCursor = beatPlaying && currentStep === stepIdx;
                    return (
                      <button
                        key={stepIdx}
                        type="button"
                        onClick={() => toggleStep(lane.id, stepIdx)}
                        aria-label={`${lane.label} krok ${stepIdx + 1}`}
                        className={`h-9 rounded border transition-colors ${
                          active
                            ? isCursor
                              ? lane.cursorClass
                              : lane.activeClass
                            : isCursor
                              ? 'border-slate-400 bg-slate-200 dark:border-slate-500 dark:bg-slate-700'
                              : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#0B0F17] hover:border-slate-400'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Tablet DJ Deck: 2 Interactive Jog Wheels + Crossfader */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A26] p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Disc3 className="h-5 w-5 text-cyan-500" />
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Stół DJ na tablet — 2 koła Jog i Crossfader
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kręć palcem po talerzach, aby skreczować i regulować płynnie przejście między Deck A i Deck B.
              </p>
            </div>
          </div>
        </div>

        {/* 2 Side-by-Side Jog Wheels */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DjJogWheel
            deckId="A"
            trackLabel={getDeckTrackLabel('A')}
            isPlaying={decks.A.isPlaying}
            tempo={decks.A.tempo}
            onTogglePlay={() => toggleDeckPlay('A')}
            onChangeTempo={(t) => updateDeckTempo('A', t)}
          />
          <DjJogWheel
            deckId="B"
            trackLabel={getDeckTrackLabel('B')}
            isPlaying={decks.B.isPlaying}
            tempo={decks.B.tempo}
            onTogglePlay={() => toggleDeckPlay('B')}
            onChangeTempo={(t) => updateDeckTempo('B', t)}
          />
        </div>

        {/* Tablet Crossfader A <-> B */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F17] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleCrossfader(-100)}
              className="rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 min-h-[40px] font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors whitespace-nowrap"
            >
              Tylko Deck A
            </button>
            <button
              type="button"
              onClick={() => handleCrossfader(0)}
              className="rounded-md px-3 py-2 min-h-[40px] font-mono tabular-nums font-semibold bg-gradient-to-r from-cyan-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent hover:opacity-80"
            >
              Crossfader ({crossfader === 0 ? '50 / 50' : crossfader < 0 ? `A ${Math.abs(crossfader)}%` : `B ${crossfader}%`})
            </button>
            <button
              type="button"
              onClick={() => handleCrossfader(100)}
              className="rounded-md border border-fuchsia-500/40 bg-fuchsia-500/10 px-3 py-2 min-h-[40px] font-semibold text-fuchsia-700 dark:text-fuchsia-300 hover:bg-fuchsia-500/20 transition-colors whitespace-nowrap"
            >
              Tylko Deck B
            </button>
          </div>
          <div className="relative flex items-center py-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-2 rounded-full bg-gradient-to-r from-cyan-500 via-violet-500 to-fuchsia-500 opacity-35"
            />
            <input
              type="range"
              min={-100}
              max={100}
              value={crossfader}
              onChange={(e) => handleCrossfader(Number(e.target.value))}
              aria-label="Crossfader między odtwarzaczem A i B"
              className="relative z-10 w-full h-8 accent-violet-500 cursor-pointer bg-transparent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
