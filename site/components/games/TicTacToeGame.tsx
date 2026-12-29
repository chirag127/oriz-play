'use client';

import { LightbulbIcon, RotateCcwIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@chirag127/oriz-ui';
import { cryptoRng } from '@/lib/games/random';
import {
  type Cell,
  computerMove,
  emptyBoard,
  hint,
  isDraw,
  type Level,
  type Mark,
  other,
  play,
  winner,
} from '@/lib/games/tic-tac-toe';
import { cn } from '@chirag127/oriz-ui/lib/utils';
import { GamePanel, Segmented, Stat, Status } from './controls';

type Mode = Level | '2p';

export function TicTacToeGame() {
  const [mode, setMode] = useState<Mode>('hard');
  const [board, setBoard] = useState<Cell[]>(() => emptyBoard());
  const [turn, setTurn] = useState<Mark>('X');
  const [hintCell, setHintCell] = useState<number | null>(null);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });

  const won = winner(board);
  const draw = isDraw(board);
  const over = Boolean(won) || draw;

  const statusText = won
    ? mode === '2p'
      ? `Player ${won.mark} wins!`
      : won.mark === 'X'
        ? 'You win!'
        : 'Computer wins!'
    : draw
      ? 'It is a draw.'
      : mode === '2p'
        ? `Player ${turn}'s turn.`
        : 'Your turn (X).';

  const resetBoard = (nextMode = mode) => {
    setMode(nextMode);
    setBoard(emptyBoard());
    setTurn('X');
    setHintCell(null);
  };

  const handleSquare = (index: number) => {
    if (over || board[index] !== null) return;
    setHintCell(null);
    let next = play(board, index, turn);
    const afterPlayer = winner(next);
    if (afterPlayer) {
      setBoard(next);
      setScores((s) => ({ ...s, [afterPlayer.mark]: s[afterPlayer.mark] + 1 }));
      return;
    }
    if (isDraw(next)) {
      setBoard(next);
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
      return;
    }
    if (mode === '2p') {
      setBoard(next);
      setTurn(other(turn));
      return;
    }
    // Computer plays O immediately with minimax.
    const reply = computerMove(next, 'O', mode, cryptoRng());
    next = play(next, reply, 'O');
    setBoard(next);
    const afterBot = winner(next);
    if (afterBot) {
      setScores((s) => ({ ...s, O: s.O + 1 }));
    } else if (isDraw(next)) {
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
    }
  };

  return (
    <GamePanel className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Opponent difficulty"
          value={mode}
          options={[
            { value: 'easy', label: 'Easy' },
            { value: 'medium', label: 'Medium' },
            { value: 'hard', label: 'Hard' },
            { value: '2p', label: '2 Players' },
          ]}
          onChange={(next) => resetBoard(next)}
        />
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setHintCell(hint(board, turn))} disabled={over}>
            <LightbulbIcon aria-hidden="true" />
            Hint
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => resetBoard()}>
            <RotateCcwIcon aria-hidden="true" />
            New round
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:max-w-sm">
        <Stat label={mode === '2p' ? 'Player X' : 'You (X)'} value={scores.X} />
        <Stat label="Draws" value={scores.draws} />
        <Stat label={mode === '2p' ? 'Player O' : 'Computer (O)'} value={scores.O} />
      </div>

      <Status>{statusText}</Status>

      <fieldset className="mx-auto grid aspect-square w-full min-w-0 max-w-[300px] grid-cols-3 gap-2">
        <legend className="sr-only">Tic-Tac-Toe board</legend>
        {board.map((cell, index) => {
          const isWinning = won?.line.includes(index) ?? false;
          const isHint = hintCell === index && cell === null;
          return (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed 9-square board
              key={index}
              type="button"
              onClick={() => handleSquare(index)}
              disabled={over || cell !== null}
              aria-label={`Row ${Math.floor(index / 3) + 1} column ${(index % 3) + 1}, ${cell ?? 'empty'}`}
              className={cn(
                'grid aspect-square place-items-center rounded-xl border-2 text-4xl font-bold transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                isWinning
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : isHint
                    ? 'border-amber-600 bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100'
                    : 'border-border bg-background hover:bg-muted',
                cell === 'X' && !isWinning && 'text-sky-700 dark:text-sky-300',
                cell === 'O' && !isWinning && 'text-rose-700 dark:text-rose-300',
              )}
            >
              {cell ?? (isHint ? '•' : '')}
            </button>
          );
        })}
      </fieldset>
    </GamePanel>
  );
}
