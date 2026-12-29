'use client';

import { RotateCcwIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@chirag127/oriz-ui';
import {
  at,
  COLS,
  computerColumn,
  type Disc,
  drop,
  emptyGrid,
  findWinner,
  type Grid,
  isFull,
  type Level,
  ROWS,
} from '@/lib/games/connect-four';
import { cryptoRng } from '@/lib/games/random';
import { cn } from '@chirag127/oriz-ui/lib/utils';
import { GamePanel, Segmented, Stat, Status } from './controls';

type Mode = Level | '2p';

export function ConnectFourGame() {
  const [mode, setMode] = useState<Mode>('medium');
  const [grid, setGrid] = useState<Grid>(() => emptyGrid());
  const [turn, setTurn] = useState<Disc>(1);
  const [scores, setScores] = useState({ p1: 0, p2: 0, draws: 0 });

  const won = findWinner(grid);
  const draw = !won && isFull(grid);
  const over = Boolean(won) || draw;

  const statusText = won
    ? mode === '2p'
      ? `Player ${won.disc} (${won.disc === 1 ? 'Red' : 'Amber'}) wins!`
      : won.disc === 1
        ? 'You win!'
        : 'Computer wins!'
    : draw
      ? 'Board full — draw.'
      : mode === '2p'
        ? `Player ${turn} (${turn === 1 ? 'Red' : 'Amber'}) to move.`
        : 'Your turn (Red). Pick a column 1 to 7.';

  const reset = (nextMode = mode) => {
    setMode(nextMode);
    setGrid(emptyGrid());
    setTurn(1);
  };

  const playCol = useCallback(
    (col: number) => {
      if (over) return;
      const moveRes = drop(grid, col, turn);
      if (!moveRes) return;
      let next = moveRes.grid;
      const w1 = findWinner(next);
      if (w1) {
        setGrid(next);
        setScores((s) => ({ ...s, [w1.disc === 1 ? 'p1' : 'p2']: s[w1.disc === 1 ? 'p1' : 'p2'] + 1 }));
        return;
      }
      if (isFull(next)) {
        setGrid(next);
        setScores((s) => ({ ...s, draws: s.draws + 1 }));
        return;
      }
      if (mode === '2p') {
        setGrid(next);
        setTurn(turn === 1 ? 2 : 1);
        return;
      }
      const replyCol = computerColumn(next, 2, mode, cryptoRng());
      const replyRes = drop(next, replyCol, 2);
      if (replyRes) next = replyRes.grid;
      setGrid(next);
      const w2 = findWinner(next);
      if (w2) setScores((s) => ({ ...s, p2: s.p2 + 1 }));
      else if (isFull(next)) setScores((s) => ({ ...s, draws: s.draws + 1 }));
    },
    [grid, mode, over, turn],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '1' && event.key <= '7') {
        const tag = (event.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        event.preventDefault();
        playCol(Number(event.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playCol]);

  return (
    <GamePanel className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Connect Four opponent"
          value={mode}
          options={[
            { value: 'easy', label: 'Easy' },
            { value: 'medium', label: 'Medium' },
            { value: 'hard', label: 'Hard' },
            { value: '2p', label: '2 Players' },
          ]}
          onChange={(next) => reset(next)}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => reset()}>
          <RotateCcwIcon aria-hidden="true" />
          New round
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:max-w-sm">
        <Stat label={mode === '2p' ? 'Red (P1)' : 'You (Red)'} value={scores.p1} />
        <Stat label="Draws" value={scores.draws} />
        <Stat label={mode === '2p' ? 'Amber (P2)' : 'Computer'} value={scores.p2} />
      </div>

      <Status>{statusText}</Status>

      <div className="mx-auto max-w-[448px] space-y-2">
        <fieldset className="grid min-w-0 grid-cols-7 gap-1.5">
          <legend className="sr-only">Drop disc into column</legend>
          {Array.from({ length: COLS }, (_, col) => {
            const full = at(grid, 0, col) !== 0;
            return (
              <Button type="button"
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed 7 columns
                key={col}
                variant="secondary"
                size="sm"
                disabled={over || full}
                onClick={() => playCol(col)}
                aria-label={`Drop into column ${col + 1}`}
              >
                {col + 1}
              </Button>
            );
          })}
        </fieldset>

        <fieldset className="grid min-w-0 grid-cols-7 gap-1.5 rounded-xl bg-sky-900 p-2.5 dark:bg-sky-950">
          <legend className="sr-only">Connect Four board</legend>
          {Array.from({ length: ROWS * COLS }, (_, idx) => {
            const r = Math.floor(idx / COLS);
            const c = idx % COLS;
            const slot = grid[idx] ?? 0;
            const highlight = won?.cells.includes(idx) ?? false;
            return (
              <button
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed 42-slot grid
                key={idx}
                type="button"
                onClick={() => playCol(c)}
                disabled={over || at(grid, 0, c) !== 0}
                aria-label={`Row ${r + 1} column ${c + 1}, ${slot === 0 ? 'empty' : slot === 1 ? 'Red' : 'Amber'}`}
                className={cn(
                  'aspect-square rounded-full border-2 transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none',
                  slot === 0 && 'border-sky-800 bg-background/95',
                  slot === 1 && 'border-rose-300 bg-rose-600',
                  slot === 2 && 'border-amber-200 bg-amber-400',
                  highlight && 'ring-3 ring-white',
                )}
              />
            );
          })}
        </fieldset>
      </div>
    </GamePanel>
  );
}
