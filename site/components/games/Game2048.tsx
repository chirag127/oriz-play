'use client';

import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  LightbulbIcon,
  RotateCcwIcon,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@chirag127/oriz-ui';
import {
  addTile,
  type Board,
  canMove,
  type Direction,
  hintMove,
  maxTile,
  move,
  newGame,
} from '@/lib/games/game-2048';
import { cryptoRng, mulberry32 } from '@/lib/games/random';
import { usePlayStore } from '@/lib/store';
import { cn } from '@chirag127/oriz-ui/lib/utils';
import { GamePanel, Stat, Status } from './controls';

const INITIAL_BOARD = newGame(mulberry32(2048));

function tileClass(value: number): string {
  switch (value) {
    case 0:
      return 'bg-muted/60 text-transparent';
    case 2:
      return 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100';
    case 4:
      return 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100';
    case 8:
      return 'bg-orange-600 text-white';
    case 16:
      return 'bg-orange-700 text-white';
    case 32:
      return 'bg-red-700 text-white';
    case 64:
      return 'bg-rose-700 text-white';
    case 128:
      return 'bg-yellow-700 text-white';
    case 256:
      return 'bg-emerald-700 text-white';
    case 512:
      return 'bg-teal-700 text-white';
    case 1024:
      return 'bg-sky-700 text-white';
    default:
      return 'bg-violet-700 text-white';
  }
}

export function Game2048() {
  const [board, setBoard] = useState<Board>(() => [...INITIAL_BOARD]);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('Use arrow keys, WASD or the buttons below to slide tiles.');
  const best = usePlayStore((s) => s.best2048);
  const record2048 = usePlayStore((s) => s.record2048);

  const over = !canMove(board);
  const highest = maxTile(board);

  const step = useCallback(
    (direction: Direction) => {
      setBoard((prev) => {
        const res = move(prev, direction);
        if (!res.moved) {
          setMessage(`No tiles moved ${direction}. Try another direction.`);
          return prev;
        }
        const next = addTile(res.board, cryptoRng());
        setScore((s) => {
          const updated = s + res.gained;
          record2048(updated);
          return updated;
        });
        if (!canMove(next)) {
          setMessage('No moves left. Press New game to play again.');
        } else if (maxTile(next) >= 2048 && maxTile(prev) < 2048) {
          setMessage('You reached 2048! Keep going for a higher score.');
        } else {
          setMessage(res.gained > 0 ? `Merged +${res.gained}.` : `Moved ${direction}.`);
        }
        return next;
      });
    },
    [record2048],
  );

  const reset = () => {
    setBoard(newGame(cryptoRng()));
    setScore(0);
    setMessage('New board ready.');
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const map: Record<string, Direction> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        w: 'up',
        s: 'down',
        a: 'left',
        d: 'right',
      };
      const dir = map[event.key] ?? map[event.key.toLowerCase()];
      if (!dir) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      event.preventDefault();
      step(dir);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step]);

  const askHint = () => {
    const dir = hintMove(board);
    setMessage(dir ? `Suggested move: ${dir}.` : 'No valid moves left.');
  };

  return (
    <GamePanel className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Score" value={score} />
          <Stat label="Best" value={Math.max(best, score)} />
          <Stat label="Top tile" value={highest} />
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={askHint} disabled={over}>
            <LightbulbIcon aria-hidden="true" />
            Hint
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={reset}>
            <RotateCcwIcon aria-hidden="true" />
            New game
          </Button>
        </div>
      </div>

      <Status>{message}</Status>

      <ul
        className="mx-auto grid aspect-square w-full max-w-[360px] grid-cols-4 gap-2.5 rounded-xl bg-muted p-2.5"
        aria-label="2048 board"
      >
        {board.map((value, index) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed 16-cell board
            key={index}
            aria-label={value === 0 ? 'empty' : String(value)}
            className={cn(
              'grid aspect-square place-items-center rounded-lg font-bold tabular-nums select-none transition-colors',
              value >= 1024 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl',
              tileClass(value),
            )}
          >
            {value === 0 ? '' : value}
          </li>
        ))}
      </ul>

      <fieldset className="mx-auto flex max-w-[220px] flex-col items-center gap-1.5">
        <legend className="sr-only">Slide controls</legend>
        <Button type="button"
          variant="secondary"
          size="icon"
          onClick={() => step('up')}
          disabled={over}
          aria-label="Slide up"
        >
          <ArrowUpIcon aria-hidden="true" />
        </Button>
        <div className="flex gap-1.5">
          <Button type="button"
            variant="secondary"
            size="icon"
            onClick={() => step('left')}
            disabled={over}
            aria-label="Slide left"
          >
            <ArrowLeftIcon aria-hidden="true" />
          </Button>
          <Button type="button"
            variant="secondary"
            size="icon"
            onClick={() => step('down')}
            disabled={over}
            aria-label="Slide down"
          >
            <ArrowDownIcon aria-hidden="true" />
          </Button>
          <Button type="button"
            variant="secondary"
            size="icon"
            onClick={() => step('right')}
            disabled={over}
            aria-label="Slide right"
          >
            <ArrowRightIcon aria-hidden="true" />
          </Button>
        </div>
      </fieldset>
    </GamePanel>
  );
}
