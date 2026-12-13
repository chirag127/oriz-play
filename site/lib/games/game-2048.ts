// 2048 rules: slide, merge once per move, spawn a 2 (90%) or 4 (10%).
import { type Rng, randInt } from './random';

export const SIZE = 4;
export type Board = number[];
export type Direction = 'up' | 'down' | 'left' | 'right';

export function emptyBoard(): Board {
  return Array<number>(SIZE * SIZE).fill(0);
}

/** Puts a new tile on a random empty cell. Returns the board unchanged when it is full. */
export function addTile(board: readonly number[], rng: Rng): Board {
  const empty = board.flatMap((value, index) => (value === 0 ? [index] : []));
  if (empty.length === 0) return [...board];
  const next = [...board];
  const index = empty[randInt(empty.length, rng)] ?? 0;
  next[index] = rng() < 0.9 ? 2 : 4;
  return next;
}

export function newGame(rng: Rng): Board {
  return addTile(addTile(emptyBoard(), rng), rng);
}

/** Slides one line toward index 0 and merges equal neighbours once. */
export function slideLine(line: readonly number[]): { line: number[]; gained: number } {
  const tiles = line.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < tiles.length; i += 1) {
    const value = tiles[i] ?? 0;
    if (value === tiles[i + 1]) {
      out.push(value * 2);
      gained += value * 2;
      i += 1;
    } else out.push(value);
  }
  while (out.length < line.length) out.push(0);
  return { line: out, gained };
}

function lineIndexes(direction: Direction, k: number): number[] {
  const idx: number[] = [];
  for (let j = 0; j < SIZE; j += 1) {
    switch (direction) {
      case 'left':
        idx.push(k * SIZE + j);
        break;
      case 'right':
        idx.push(k * SIZE + (SIZE - 1 - j));
        break;
      case 'up':
        idx.push(j * SIZE + k);
        break;
      case 'down':
        idx.push((SIZE - 1 - j) * SIZE + k);
        break;
    }
  }
  return idx;
}

export function move(
  board: readonly number[],
  direction: Direction,
): { board: Board; moved: boolean; gained: number } {
  const next = [...board];
  let gained = 0;
  for (let k = 0; k < SIZE; k += 1) {
    const idx = lineIndexes(direction, k);
    const result = slideLine(idx.map((i) => board[i] ?? 0));
    gained += result.gained;
    idx.forEach((i, j) => {
      next[i] = result.line[j] ?? 0;
    });
  }
  const moved = next.some((v, i) => v !== board[i]);
  return { board: next, moved, gained };
}

export function canMove(board: readonly number[]): boolean {
  return (['up', 'down', 'left', 'right'] as const).some((d) => move(board, d).moved);
}

export const maxTile = (board: readonly number[]): number => Math.max(0, ...board);

/** Picks the move that keeps the most empty cells, for the hint button. */
export function hintMove(board: readonly number[]): Direction | null {
  let best: Direction | null = null;
  let bestScore = -1;
  for (const direction of ['left', 'down', 'right', 'up'] as const) {
    const result = move(board, direction);
    if (!result.moved) continue;
    const score = result.board.filter((v) => v === 0).length * 10 + result.gained;
    if (score > bestScore) {
      bestScore = score;
      best = direction;
    }
  }
  return best;
}
