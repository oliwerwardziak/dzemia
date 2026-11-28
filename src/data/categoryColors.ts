import { SoundCategoryId } from './sounds';

export interface CategoryColorTheme {
  dot: string;
  sidebarActive: string;
  cardBorderHover: string;
  cardPlaying: string;
  playBtnPlaying: string;
  loopBtnActive: string;
  progressTrack: string;
  progressBar: string;
  cueBadge: string;
  textAccent: string;
  ringFocus: string;
}

const THEMES: Record<Exclude<SoundCategoryId, 'all'>, CategoryColorTheme> = {
  nowoczesne: {
    dot: 'bg-fuchsia-500',
    sidebarActive: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 font-semibold',
    cardBorderHover: 'hover:border-fuchsia-300 dark:hover:border-fuchsia-500/50',
    cardPlaying: 'border-fuchsia-500 bg-fuchsia-50/75 dark:border-fuchsia-500/80 dark:bg-fuchsia-950/25',
    playBtnPlaying: 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white hover:from-fuchsia-700 hover:to-pink-700',
    loopBtnActive: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300',
    progressTrack: 'bg-fuchsia-500/20',
    progressBar: 'bg-gradient-to-r from-fuchsia-500 to-pink-500',
    cueBadge: 'text-fuchsia-600 dark:text-fuchsia-400',
    textAccent: 'text-fuchsia-600 dark:text-fuchsia-400',
    ringFocus: 'focus-visible:ring-fuchsia-500',
  },
  wejscia: {
    dot: 'bg-violet-500',
    sidebarActive: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 font-semibold',
    cardBorderHover: 'hover:border-violet-300 dark:hover:border-violet-500/50',
    cardPlaying: 'border-violet-500 bg-violet-50/75 dark:border-violet-500/80 dark:bg-violet-950/25',
    playBtnPlaying: 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700',
    loopBtnActive: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
    progressTrack: 'bg-violet-500/20',
    progressBar: 'bg-gradient-to-r from-violet-500 to-indigo-500',
    cueBadge: 'text-violet-600 dark:text-violet-400',
    textAccent: 'text-violet-600 dark:text-violet-400',
    ringFocus: 'focus-visible:ring-violet-500',
  },
  muzyka: {
    dot: 'bg-emerald-500',
    sidebarActive: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold',
    cardBorderHover: 'hover:border-emerald-300 dark:hover:border-emerald-500/50',
    cardPlaying: 'border-emerald-500 bg-emerald-50/75 dark:border-emerald-500/80 dark:bg-emerald-950/25',
    playBtnPlaying: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700',
    loopBtnActive: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    progressTrack: 'bg-emerald-500/20',
    progressBar: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    cueBadge: 'text-emerald-600 dark:text-emerald-400',
    textAccent: 'text-emerald-600 dark:text-emerald-400',
    ringFocus: 'focus-visible:ring-emerald-500',
  },
  niebo: {
    dot: 'bg-sky-500',
    sidebarActive: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold',
    cardBorderHover: 'hover:border-sky-300 dark:hover:border-sky-500/50',
    cardPlaying: 'border-sky-500 bg-sky-50/75 dark:border-sky-500/80 dark:bg-sky-950/25',
    playBtnPlaying: 'bg-gradient-to-r from-sky-500 to-cyan-600 text-white hover:from-sky-600 hover:to-cyan-700',
    loopBtnActive: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    progressTrack: 'bg-sky-500/20',
    progressBar: 'bg-gradient-to-r from-sky-400 to-cyan-500',
    cueBadge: 'text-sky-600 dark:text-sky-400',
    textAccent: 'text-sky-600 dark:text-sky-400',
    ringFocus: 'focus-visible:ring-sky-500',
  },
  pasterze: {
    dot: 'bg-green-500',
    sidebarActive: 'bg-green-500/15 text-green-700 dark:text-green-300 font-semibold',
    cardBorderHover: 'hover:border-green-300 dark:hover:border-green-500/50',
    cardPlaying: 'border-green-500 bg-green-50/75 dark:border-green-500/80 dark:bg-green-950/25',
    playBtnPlaying: 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700',
    loopBtnActive: 'bg-green-500/15 text-green-700 dark:text-green-300',
    progressTrack: 'bg-green-500/20',
    progressBar: 'bg-gradient-to-r from-green-500 to-lime-500',
    cueBadge: 'text-green-600 dark:text-green-400',
    textAccent: 'text-green-600 dark:text-green-400',
    ringFocus: 'focus-visible:ring-green-500',
  },
  herod: {
    dot: 'bg-rose-500',
    sidebarActive: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 font-semibold',
    cardBorderHover: 'hover:border-rose-300 dark:hover:border-rose-500/50',
    cardPlaying: 'border-rose-500 bg-rose-50/75 dark:border-rose-500/80 dark:bg-rose-950/25',
    playBtnPlaying: 'bg-gradient-to-r from-rose-600 to-red-600 text-white hover:from-rose-700 hover:to-red-700',
    loopBtnActive: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    progressTrack: 'bg-rose-500/20',
    progressBar: 'bg-gradient-to-r from-rose-500 to-red-500',
    cueBadge: 'text-rose-600 dark:text-rose-400',
    textAccent: 'text-rose-600 dark:text-rose-400',
    ringFocus: 'focus-visible:ring-rose-500',
  },
  podroz: {
    dot: 'bg-blue-500',
    sidebarActive: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 font-semibold',
    cardBorderHover: 'hover:border-blue-300 dark:hover:border-blue-500/50',
    cardPlaying: 'border-blue-500 bg-blue-50/75 dark:border-blue-500/80 dark:bg-blue-950/25',
    playBtnPlaying: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700',
    loopBtnActive: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
    progressTrack: 'bg-blue-500/20',
    progressBar: 'bg-gradient-to-r from-blue-500 to-indigo-500',
    cueBadge: 'text-blue-600 dark:text-blue-400',
    textAccent: 'text-blue-600 dark:text-blue-400',
    ringFocus: 'focus-visible:ring-blue-500',
  },
  narodziny: {
    dot: 'bg-pink-500',
    sidebarActive: 'bg-pink-500/15 text-pink-700 dark:text-pink-300 font-semibold',
    cardBorderHover: 'hover:border-pink-300 dark:hover:border-pink-500/50',
    cardPlaying: 'border-pink-500 bg-pink-50/75 dark:border-pink-500/80 dark:bg-pink-950/25',
    playBtnPlaying: 'bg-gradient-to-r from-pink-600 to-rose-600 text-white hover:from-pink-700 hover:to-rose-700',
    loopBtnActive: 'bg-pink-500/15 text-pink-700 dark:text-pink-300',
    progressTrack: 'bg-pink-500/20',
    progressBar: 'bg-gradient-to-r from-pink-500 to-rose-500',
    cueBadge: 'text-pink-600 dark:text-pink-400',
    textAccent: 'text-pink-600 dark:text-pink-400',
    ringFocus: 'focus-visible:ring-pink-500',
  },
  teatr: {
    dot: 'bg-cyan-500',
    sidebarActive: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-semibold',
    cardBorderHover: 'hover:border-cyan-300 dark:hover:border-cyan-500/50',
    cardPlaying: 'border-cyan-500 bg-cyan-50/75 dark:border-cyan-500/80 dark:bg-cyan-950/25',
    playBtnPlaying: 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-700 hover:to-blue-700',
    loopBtnActive: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
    progressTrack: 'bg-cyan-500/20',
    progressBar: 'bg-gradient-to-r from-cyan-500 to-blue-500',
    cueBadge: 'text-cyan-600 dark:text-cyan-400',
    textAccent: 'text-cyan-600 dark:text-cyan-400',
    ringFocus: 'focus-visible:ring-cyan-500',
  },
};

export function getCategoryTheme(category: Exclude<SoundCategoryId, 'all'>): CategoryColorTheme {
  return THEMES[category] ?? THEMES.teatr;
}
