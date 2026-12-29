'use client';

import { LightbulbIcon, RotateCcwIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@chirag127/oriz-ui';
import {
  dailyWord,
  evaluateGuess,
  hintWord,
  isValidGuess,
  keyboardStates,
  type LetterState,
  MAX_GUESSES,
  randomWord,
  WORD_LENGTH,
} from '@/lib/games/daily-word';
import { cryptoRng, dayKey } from '@/lib/games/random';
import { usePlayStore } from '@/lib/store';
import { cn } from '@chirag127/oriz-ui/lib/utils';
import { GamePanel, Segmented, Stat, Status } from './controls';

type PlayMode = 'daily' | 'practice';

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
] as const;

const TILE_STYLE: Record<LetterState, string> = {
  correct: 'border-emerald-700 bg-emerald-700 text-white',
  present: 'border-amber-700 bg-amber-700 text-white',
  absent: 'border-zinc-600 bg-zinc-600 text-white',
};

const KEY_STYLE: Record<LetterState, string> = {
  correct: 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800',
  present: 'bg-amber-700 text-white border-amber-700 hover:bg-amber-800',
  absent: 'bg-zinc-600 text-white border-zinc-600 hover:bg-zinc-700',
};

export function DailyWordGame() {
  const [mode, setMode] = useState<PlayMode>('daily');
  const [answer, setAnswer] = useState('CRANE');
  const [puzzleNum, setPuzzleNum] = useState(1);
  const [todayKey, setTodayKey] = useState('');
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [message, setMessage] = useState('Type a 5-letter word and press Enter.');
  const streak = usePlayStore((s) => s.dailyWordStreak);
  const recordDailyWordWin = usePlayStore((s) => s.recordDailyWordWin);

  useEffect(() => {
    const now = new Date();
    const daily = dailyWord(now);
    setAnswer(daily.word);
    setPuzzleNum(daily.number);
    setTodayKey(dayKey(now));
  }, []);

  const won = guesses.includes(answer);
  const lost = !won && guesses.length >= MAX_GUESSES;
  const finished = won || lost;
  const keyMap = keyboardStates(guesses, answer);

  const startMode = useCallback((nextMode: PlayMode) => {
    setMode(nextMode);
    setGuesses([]);
    setCurrent('');
    if (nextMode === 'daily') {
      const now = new Date();
      const daily = dailyWord(now);
      setAnswer(daily.word);
      setPuzzleNum(daily.number);
      setTodayKey(dayKey(now));
      setMessage(`Daily puzzle #${daily.number}. Type a 5-letter word.`);
    } else {
      setAnswer(randomWord(cryptoRng()));
      setMessage('Practice round started. Guess the 5-letter word.');
    }
  }, []);

  const submitGuess = useCallback(() => {
    if (finished) return;
    if (current.length < WORD_LENGTH) {
      setMessage(`Need ${WORD_LENGTH - current.length} more letter(s).`);
      return;
    }
    if (!isValidGuess(current)) {
      setMessage('Use 5 English letters A to Z.');
      return;
    }
    const nextGuesses = [...guesses, current];
    setGuesses(nextGuesses);
    setCurrent('');
    if (current === answer) {
      setMessage(`Solved in ${nextGuesses.length} ${nextGuesses.length === 1 ? 'try' : 'tries'}!`);
      if (mode === 'daily' && todayKey) recordDailyWordWin(todayKey);
    } else if (nextGuesses.length >= MAX_GUESSES) {
      setMessage(`Out of tries. The word was ${answer}.`);
    } else {
      setMessage(`${MAX_GUESSES - nextGuesses.length} tries left.`);
    }
  }, [answer, current, finished, guesses, mode, recordDailyWordWin, todayKey]);

  const handleKey = useCallback(
    (key: string) => {
      if (finished) return;
      if (key === 'ENTER') {
        submitGuess();
        return;
      }
      if (key === 'BACK' || key === 'BACKSPACE') {
        setCurrent((prev) => prev.slice(0, -1));
        return;
      }
      if (/^[A-Z]$/.test(key)) {
        setCurrent((prev) => (prev.length < WORD_LENGTH ? prev + key : prev));
      }
    },
    [finished, submitGuess],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = event.key.toUpperCase();
      if (k === 'ENTER' || k === 'BACKSPACE' || /^[A-Z]$/.test(k)) {
        event.preventDefault();
        handleKey(k);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  const showHint = () => {
    if (finished) return;
    const { suggestion, candidates } = hintWord(guesses, answer);
    if (!suggestion) {
      setMessage('No candidate left in the word bank.');
      return;
    }
    setMessage(`Hint (${candidates} matching word${candidates === 1 ? '' : 's'}): try ${suggestion}.`);
  };

  return (
    <GamePanel className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Game mode"
          value={mode}
          options={[
            { value: 'daily', label: `Daily #${puzzleNum}` },
            { value: 'practice', label: 'Practice' },
          ]}
          onChange={startMode}
        />
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={showHint} disabled={finished}>
            <LightbulbIcon aria-hidden="true" />
            Hint
          </Button>
          {mode === 'practice' && (
            <Button type="button" variant="outline" size="sm" onClick={() => startMode('practice')}>
              <RotateCcwIcon aria-hidden="true" />
              New word
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:max-w-sm">
        <Stat label="Tries" value={`${guesses.length}/${MAX_GUESSES}`} />
        <Stat label="Daily streak" value={streak} />
        <Stat label="Mode" value={mode === 'daily' ? 'Daily' : 'Endless'} />
      </div>

      <Status>{message}</Status>

      <ol className="mx-auto grid max-w-[320px] grid-rows-6 gap-2" aria-label="Word guesses">
        {Array.from({ length: MAX_GUESSES }, (_, row) => {
          const guess = guesses[row];
          const isActive = row === guesses.length && !finished;
          const states = guess ? evaluateGuess(guess, answer) : null;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed 6-row grid
            <li key={row} className="relative grid grid-cols-5 gap-2">
              <span className="sr-only">
                {guess
                  ? `Guess ${row + 1}: ${guess
                      .split('')
                      .map((l, i) => `${l} ${states?.[i] ?? ''}`)
                      .join(', ')}`
                  : isActive && current
                    ? `Guess ${row + 1}, typing: ${current.split('').join(' ')}`
                    : `Guess ${row + 1}: empty`}
              </span>
              {Array.from({ length: WORD_LENGTH }, (_, col) => {
                const letter = guess ? (guess[col] ?? '') : isActive ? (current[col] ?? '') : '';
                const state = states?.[col];
                return (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed 5-column row
                    key={col}
                    aria-hidden="true"
                    className={cn(
                      'grid aspect-square place-items-center rounded-md border-2 text-2xl font-bold uppercase select-none transition-colors',
                      state
                        ? TILE_STYLE[state]
                        : letter
                          ? 'border-foreground/60 bg-background text-foreground'
                          : 'border-border bg-muted/40 text-foreground',
                    )}
                  >
                    {letter}
                  </div>
                );
              })}
            </li>
          );
        })}
      </ol>

      <fieldset className="mx-auto w-full min-w-0 max-w-lg space-y-1.5">
        <legend className="sr-only">On-screen keyboard</legend>
        {KEY_ROWS.map((row) => (
          <div key={row.join('-')} className="flex min-w-0 flex-wrap justify-center gap-0.5 sm:gap-1">
            {row.map((key) => {
              const st = key.length === 1 ? keyMap[key] : undefined;
              const wide = key === 'ENTER' || key === 'BACK';
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  disabled={finished}
                  aria-label={key === 'BACK' ? 'Delete letter' : key === 'ENTER' ? 'Enter guess' : key}
                  className={cn(
                    'h-11 rounded-md border text-sm font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-50',
                    wide
                      ? 'order-last min-w-12 basis-[calc(50%-0.125rem)] px-1.5 sm:order-none sm:basis-auto sm:px-3.5'
                      : 'min-w-6 flex-1 sm:min-w-9',
                    st
                      ? KEY_STYLE[st]
                      : 'border-border bg-secondary text-secondary-foreground hover:bg-muted',
                  )}
                >
                  {key === 'BACK' ? 'Delete' : key === 'ENTER' ? 'Enter' : key}
                </button>
              );
            })}
          </div>
        ))}
      </fieldset>
    </GamePanel>
  );
}
