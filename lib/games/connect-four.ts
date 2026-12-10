// Connect Four with an alpha-beta search opponent (classic game AI, no AI service).
import type { Rng } from './random';

export const ROWS = 6;
export const COLS = 7;
export type Disc = 1 | 2;
export type Slot = Disc | 0;
/** Row-major, row 0 at the top. */
export type Grid = Slot[];
export type Level = 'easy' | 'medium' | 'hard';

export const DEPTH: Record<Level, number> = { easy: 2, medium: 4, hard: 6 };

export function emptyGrid(): Grid {
  return Array<Slot>(ROWS * COLS).fill(0);
}

export const at = (grid: readonly Slot[], row: number, col: number): Slot => grid[row * COLS + col] ?? 0;

export function validColumns(grid: readonly Slot[]): number[] {
  const cols: number[] = [];
  for (let col = 0; col < COLS; col += 1) if (at(grid, 0, col) === 0) cols.push(col);
  return cols;
}

/** Drops a disc. Returns the new grid and the row it landed in, or null when the column is full. */
export function drop(grid: readonly Slot[], col: number, disc: Disc): { grid: Grid; row: number } | null {
  for (let row = ROWS - 1; row >= 0; row -= 1) {
    if (at(grid, row, col) === 0) {
      const next = [...grid];
      next[row * COLS + col] = disc;
      return { grid: next, row };
    }
  }
  return null;
}

const DIRECTIONS: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

/** The winning disc and its four cells, or null. */
export function findWinner(grid: readonly Slot[]): { disc: Disc; cells: number[] } | null {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const disc = at(grid, row, col);
      if (disc === 0) continue;
      for (const [dr, dc] of DIRECTIONS) {
        const cells: number[] = [];
        for (let k = 0; k < 4; k += 1) {
          const r = row + dr * k;
          const c = col + dc * k;
          if (r < 0 || r >= ROWS || c < 0 || c >= COLS || at(grid, r, c) !== disc) break;
          cells.push(r * COLS + c);
        }
        if (cells.length === 4) return { disc, cells };
      }
    }
  }
  return null;
}

export const isFull = (grid: readonly Slot[]): boolean => validColumns(grid).length === 0;

function scoreWindow(window: readonly Slot[], disc: Disc): number {
  const opp: Disc = disc === 1 ? 2 : 1;
  const mine = window.filter((s) => s === disc).length;
  const theirs = window.filter((s) => s === opp).length;
  const empty = window.filter((s) => s === 0).length;
  if (mine === 4) return 1000;
  if (mine === 3 && empty === 1) return 5;
  if (mine === 2 && empty === 2) return 2;
  if (theirs === 3 && empty === 1) return -4;
  return 0;
}

/** Static score of a position for `disc`. */
export function evaluate(grid: readonly Slot[], disc: Disc): number {
  let score = 0;
  for (let row = 0; row < ROWS; row += 1) if (at(grid, row, 3) === disc) score += 3;
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      for (const [dr, dc] of DIRECTIONS) {
        const endR = row + dr * 3;
        const endC = col + dc * 3;
        if (endR < 0 || endR >= ROWS || endC < 0 || endC >= COLS) continue;
        const window: Slot[] = [];
        for (let k = 0; k < 4; k += 1) window.push(at(grid, row + dr * k, col + dc * k));
        score += scoreWindow(window, disc);
      }
    }
  }
  return score;
}

const ORDER = [3, 2, 4, 1, 5, 0, 6];

function search(
  grid: Grid,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  me: Disc,
): number {
  const won = findWinner(grid);
  if (won) return won.disc === me ? 100_000 + depth : -100_000 - depth;
  if (isFull(grid)) return 0;
  if (depth === 0) return evaluate(grid, me);
  const opp: Disc = me === 1 ? 2 : 1;
  let a = alpha;
  let b = beta;
  if (maximizing) {
    let value = -Infinity;
    for (const col of ORDER) {
      const next = drop(grid, col, me);
      if (!next) continue;
      value = Math.max(value, search(next.grid, depth - 1, a, b, false, me));
      a = Math.max(a, value);
      if (a >= b) break;
    }
    return value;
  }
  let value = Infinity;
  for (const col of ORDER) {
    const next = drop(grid, col, opp);
    if (!next) continue;
    value = Math.min(value, search(next.grid, depth - 1, a, b, true, me));
    b = Math.min(b, value);
    if (a >= b) break;
  }
  return value;
}

/** The computer's column. Easy also makes random moves 40% of the time. */
export function computerColumn(grid: readonly Slot[], disc: Disc, level: Level, rng: Rng): number {
  const cols = validColumns(grid);
  if (cols.length === 0) throw new Error('The board is full.');
  if (level === 'easy' && rng() < 0.4) return cols[Math.floor(rng() * cols.length)] ?? cols[0] ?? 0;
  let best = -Infinity;
  let choices: number[] = [];
  for (const col of ORDER) {
    const next = drop(grid, col, disc);
    if (!next) continue;
    const score = search(next.grid, DEPTH[level] - 1, -Infinity, Infinity, false, disc);
    if (score > best) {
      best = score;
      choices = [col];
    } else if (score === best) choices.push(col);
  }
  return choices[Math.floor(rng() * choices.length)] ?? choices[0] ?? cols[0] ?? 0;
}
