// Sudoku: solver, unique-solution puzzle generator, conflicts and hints. 81 cells, 0 = empty.
import { type Rng, shuffle } from './random';

export type Grid = number[];
export type Difficulty = 'easy' | 'medium' | 'hard';

/** Target number of given cells. Fewer givens is harder. */
export const CLUES: Record<Difficulty, number> = { easy: 40, medium: 32, hard: 27 };

export const rowOf = (i: number): number => Math.floor(i / 9);
export const colOf = (i: number): number => i % 9;
export const boxOf = (i: number): number => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);

const PEERS: number[][] = Array.from({ length: 81 }, (_, i) => {
  const peers: number[] = [];
  for (let j = 0; j < 81; j += 1) {
    if (j !== i && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i))) peers.push(j);
  }
  return peers;
});

export function canPlace(grid: readonly number[], index: number, value: number): boolean {
  for (const peer of PEERS[index] ?? []) if (grid[peer] === value) return false;
  return true;
}

function candidates(grid: readonly number[], index: number): number[] {
  const used = new Set<number>();
  for (const peer of PEERS[index] ?? []) used.add(grid[peer] ?? 0);
  const out: number[] = [];
  for (let v = 1; v <= 9; v += 1) if (!used.has(v)) out.push(v);
  return out;
}

/** Fewest-candidates empty cell, or -1 when the grid is full. */
function bestEmpty(grid: readonly number[]): { index: number; options: number[] } {
  let index = -1;
  let options: number[] = [];
  for (let i = 0; i < 81; i += 1) {
    if (grid[i] !== 0) continue;
    const c = candidates(grid, i);
    if (index === -1 || c.length < options.length) {
      index = i;
      options = c;
      if (c.length <= 1) break;
    }
  }
  return { index, options };
}

/** Counts solutions up to `limit`. */
export function countSolutions(grid: readonly number[], limit = 2): number {
  const work = [...grid];
  let count = 0;
  const walk = (): void => {
    if (count >= limit) return;
    const { index, options } = bestEmpty(work);
    if (index === -1) {
      count += 1;
      return;
    }
    for (const v of options) {
      work[index] = v;
      walk();
      if (count >= limit) break;
    }
    work[index] = 0;
  };
  walk();
  return count;
}

/** Solves a puzzle. Returns null when it has no solution or breaks the rules. */
export function solve(grid: readonly number[], rng?: Rng): Grid | null {
  if (grid.length !== 81) return null;
  for (let i = 0; i < 81; i += 1) {
    const v = grid[i] ?? 0;
    if (v !== 0 && !canPlace(grid, i, v)) return null;
  }
  const work = [...grid];
  const walk = (): boolean => {
    const { index, options } = bestEmpty(work);
    if (index === -1) return true;
    for (const v of rng ? shuffle(options, rng) : options) {
      work[index] = v;
      if (walk()) return true;
    }
    work[index] = 0;
    return false;
  };
  return walk() ? work : null;
}

/** A new puzzle with exactly one solution. */
export function generate(difficulty: Difficulty, rng: Rng): { puzzle: Grid; solution: Grid } {
  const solution = solve(Array<number>(81).fill(0), rng);
  if (!solution) throw new Error('Could not build a full grid.');
  const puzzle = [...solution];
  let givens = 81;
  for (const index of shuffle(
    Array.from({ length: 81 }, (_, i) => i),
    rng,
  )) {
    if (givens <= CLUES[difficulty]) break;
    const keep = puzzle[index] ?? 0;
    puzzle[index] = 0;
    if (countSolutions(puzzle, 2) !== 1) puzzle[index] = keep;
    else givens -= 1;
  }
  return { puzzle, solution };
}

/** Indexes of filled cells that clash with a peer. */
export function conflicts(grid: readonly number[]): Set<number> {
  const bad = new Set<number>();
  for (let i = 0; i < 81; i += 1) {
    const v = grid[i] ?? 0;
    if (v === 0) continue;
    for (const peer of PEERS[i] ?? []) {
      if (grid[peer] === v) {
        bad.add(i);
        bad.add(peer);
      }
    }
  }
  return bad;
}

export const isSolved = (grid: readonly number[], solution: readonly number[]): boolean =>
  grid.every((v, i) => v === solution[i]);

/** A hint: the first wrong cell to fix, else the empty cell with the fewest options. */
export function hint(
  grid: readonly number[],
  solution: readonly number[],
): { index: number; value: number; reason: 'wrong' | 'empty' } | null {
  for (let i = 0; i < 81; i += 1) {
    const v = grid[i] ?? 0;
    if (v !== 0 && v !== solution[i]) return { index: i, value: solution[i] ?? 0, reason: 'wrong' };
  }
  const { index } = bestEmpty(grid);
  if (index === -1) return null;
  return { index, value: solution[index] ?? 0, reason: 'empty' };
}
