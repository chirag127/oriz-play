'use client';

// Local game stats and saved characters via zustand + persist (stays on device, never throws in private mode).
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { Character } from './games/persona';

const MEMORY_FALLBACK = new Map<string, string>();

const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(name);
      }
    } catch {
      // Blocked storage in private mode or previews.
    }
    return MEMORY_FALLBACK.get(name) ?? null;
  },
  setItem: (name, value) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // Blocked storage.
    }
    MEMORY_FALLBACK.set(name, value);
  },
  removeItem: (name) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(name);
        return;
      }
    } catch {
      // Blocked storage.
    }
    MEMORY_FALLBACK.delete(name);
  },
};

export interface PlayStatsState {
  best2048: number;
  bestWpm: number;
  dailyWordStreak: number;
  dailyWordLastSolved: string | null;
  triviaBestScore: number;
  riddlesSolved: readonly string[];
  customCharacters: readonly Character[];
  record2048: (score: number) => void;
  recordWpm: (wpm: number) => void;
  recordDailyWordWin: (day: string) => void;
  recordTriviaScore: (score: number) => void;
  recordRiddleSolved: (id: string) => void;
  saveCharacter: (character: Character) => void;
  deleteCharacter: (id: string) => void;
}

export const usePlayStore = create<PlayStatsState>()(
  persist(
    (set) => ({
      best2048: 0,
      bestWpm: 0,
      dailyWordStreak: 0,
      dailyWordLastSolved: null,
      triviaBestScore: 0,
      riddlesSolved: [],
      customCharacters: [],
      record2048: (score) => set((s) => ({ best2048: Math.max(s.best2048, score) })),
      recordWpm: (wpm) => set((s) => ({ bestWpm: Math.max(s.bestWpm, wpm) })),
      recordDailyWordWin: (day) =>
        set((s) => {
          if (s.dailyWordLastSolved === day) return s;
          return { dailyWordStreak: s.dailyWordStreak + 1, dailyWordLastSolved: day };
        }),
      recordTriviaScore: (score) => set((s) => ({ triviaBestScore: Math.max(s.triviaBestScore, score) })),
      recordRiddleSolved: (id) =>
        set((s) => (s.riddlesSolved.includes(id) ? s : { riddlesSolved: [...s.riddlesSolved, id] })),
      saveCharacter: (character) =>
        set((s) => {
          const exists = s.customCharacters.some((c) => c.id === character.id);
          return {
            customCharacters: exists
              ? s.customCharacters.map((c) => (c.id === character.id ? character : c))
              : [character, ...s.customCharacters],
          };
        }),
      deleteCharacter: (id) =>
        set((s) => ({
          customCharacters: s.customCharacters.filter((c) => c.id !== id),
        })),
    }),
    {
      name: 'oriz-play:v1',
      storage: createJSONStorage(() => safeStorage),
      // PlayShell calls rehydrate() after mount, so server HTML and the first client render match.
      skipHydration: true,
    },
  ),
);
