// Tic-tac-toe with a classic minimax opponent. No AI service: the computer plays from game rules.
import { pick, type Rng } from './random';

export type Mark = 'X' | 'O';
export type Cell = Mark | null;
export type Level = 'easy' | 'medium' | 'hard';

export const LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function emptyBoard(): Cell[] {
  return Array<Cell>(9).fill(null);
}

export function winner(board: readonly Cell[]): { mark: Mark; line: readonly number[] } | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    const mark = board[a];
    if (mark && mark === board[b] && mark === board[c]) return { mark, line };
  }
  return null;
}

export function emptyCells(board: readonly Cell[]): number[] {
  return board.flatMap((cell, index) => (cell === null ? [index] : []));
}

export function isDraw(board: readonly Cell[]): boolean {
  return !winner(board) && emptyCells(board).length === 0;
}

export const other = (mark: Mark): Mark => (mark === 'X' ? 'O' : 'X');

export function play(board: readonly Cell[], index: number, mark: Mark): Cell[] {
  if (board[index] !== null || winner(board)) throw new Error('That square is taken or the game is over.');
  const next = [...board];
  next[index] = mark;
  return next;
}

/** Minimax score from `me`'s view. Faster wins score higher. */
function minimax(board: Cell[], turn: Mark, me: Mark, depth: number): number {
  const won = winner(board);
  if (won) return won.mark === me ? 10 - depth : depth - 10;
  const free = emptyCells(board);
  if (free.length === 0) return 0;
  let best = turn === me ? -Infinity : Infinity;
  for (const index of free) {
    board[index] = turn;
    const score = minimax(board, other(turn), me, depth + 1);
    board[index] = null;
    best = turn === me ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

/** The best squares for `mark` (all ties). */
export function bestMoves(board: readonly Cell[], mark: Mark): number[] {
  const work = [...board];
  let best = -Infinity;
  let moves: number[] = [];
  for (const index of emptyCells(work)) {
    work[index] = mark;
    const score = minimax(work, other(mark), mark, 1);
    work[index] = null;
    if (score > best) {
      best = score;
      moves = [index];
    } else if (score === best) moves.push(index);
  }
  return moves;
}

/** The computer's move. Easy is random, medium plays perfectly about 60% of the time, hard never loses. */
export function computerMove(board: readonly Cell[], mark: Mark, level: Level, rng: Rng): number {
  const free = emptyCells(board);
  if (free.length === 0 || winner(board)) throw new Error('No move left.');
  const perfect = level === 'hard' || (level === 'medium' && rng() < 0.6);
  if (!perfect) return pick(free, rng);
  return pick(bestMoves(board, mark), rng);
}

/** A hint for the player: one of the best squares. */
export function hint(board: readonly Cell[], mark: Mark): number | null {
  if (winner(board)) return null;
  return bestMoves(board, mark)[0] ?? null;
}
