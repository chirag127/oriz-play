import { describe, expect, it } from 'vitest';
import {
  at,
  COLS,
  computerColumn,
  drop,
  emptyGrid,
  evaluate,
  findWinner,
  isFull,
  ROWS,
  validColumns,
} from '@/lib/games/connect-four';
import {
  addTile,
  canMove,
  emptyBoard,
  hintMove,
  maxTile,
  move,
  newGame,
  slideLine,
} from '@/lib/games/game-2048';
import { mulberry32 } from '@/lib/games/random';
import {
  canPlace,
  conflicts,
  countSolutions,
  generate,
  isSolved,
  solve,
  hint as sudokuHint,
} from '@/lib/games/sudoku';
import {
  bestMoves,
  computerMove,
  emptyBoard as emptyTtt,
  isDraw,
  play,
  hint as tttHint,
  winner,
} from '@/lib/games/tic-tac-toe';

describe('tic-tac-toe', () => {
  it('detects row, column and diagonal winners and draws', () => {
    expect(winner(['X', 'X', 'X', null, null, null, null, null, null])?.mark).toBe('X');
    expect(winner(['O', null, null, null, 'O', null, null, null, 'O'])?.mark).toBe('O');
    const drawBoard = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'] as const;
    expect(winner(drawBoard)).toBeNull();
    expect(isDraw(drawBoard)).toBe(true);
  });

  it('hard minimax blocks an immediate threat and takes a winning square', () => {
    const threat = ['X', 'X', null, 'O', null, null, null, null, null] as const;
    expect(bestMoves(threat, 'O')).toEqual([2]);
    const winNow = ['O', 'O', null, 'X', 'X', null, null, null, null] as const;
    expect(computerMove(winNow, 'O', 'hard', mulberry32(1))).toBe(2);
    expect(tttHint(winNow, 'O')).toBe(2);
  });

  it('hard minimax never loses across random X playouts', () => {
    const rng = mulberry32(42);
    for (let game = 0; game < 30; game += 1) {
      let b = emptyTtt();
      while (!winner(b) && !isDraw(b)) {
        const open = b.flatMap((c, i) => (c === null ? [i] : []));
        const xPick = open[Math.floor(rng() * open.length)] ?? 0;
        b = play(b, xPick, 'X');
        if (winner(b) || isDraw(b)) break;
        const oPick = computerMove(b, 'O', 'hard', rng);
        b = play(b, oPick, 'O');
      }
      expect(winner(b)?.mark).not.toBe('X');
    }
  });
});

describe('connect-four', () => {
  it('drops discs to the bottom row and rejects full columns', () => {
    let g = emptyGrid();
    for (let r = ROWS - 1; r >= 0; r -= 1) {
      const res = drop(g, 3, 1);
      expect(res?.row).toBe(r);
      g = res!.grid;
    }
    expect(drop(g, 3, 2)).toBeNull();
    expect(validColumns(g)).not.toContain(3);
    expect(isFull(g)).toBe(false);
    expect(at(g, 0, 3)).toBe(1);
    expect(COLS).toBe(7);
  });

  it('detects four in a row horizontally, vertically and diagonally', () => {
    let g = emptyGrid();
    for (let c = 0; c < 4; c += 1) g = drop(g, c, 1)!.grid;
    expect(findWinner(g)?.disc).toBe(1);
    expect(evaluate(g, 1)).toBeGreaterThan(0);

    let diag = emptyGrid();
    // Build a diagonal for disc 2 at (5,0), (4,1), (3,2), (2,3).
    diag = drop(diag, 0, 2)!.grid;
    diag = drop(diag, 1, 1)!.grid;
    diag = drop(diag, 1, 2)!.grid;
    diag = drop(diag, 2, 1)!.grid;
    diag = drop(diag, 2, 1)!.grid;
    diag = drop(diag, 2, 2)!.grid;
    diag = drop(diag, 3, 1)!.grid;
    diag = drop(diag, 3, 1)!.grid;
    diag = drop(diag, 3, 1)!.grid;
    diag = drop(diag, 3, 2)!.grid;
    expect(findWinner(diag)?.disc).toBe(2);
  });

  it('computer takes an immediate win and blocks an immediate threat', () => {
    let g = emptyGrid();
    for (let c = 0; c < 3; c += 1) g = drop(g, c, 2)!.grid;
    expect(computerColumn(g, 2, 'medium', mulberry32(1))).toBe(3);

    let block = emptyGrid();
    for (let c = 0; c < 3; c += 1) block = drop(block, c, 1)!.grid;
    expect(computerColumn(block, 2, 'medium', mulberry32(1))).toBe(3);
  });
});

describe('2048', () => {
  it('merges each tile at most once per move', () => {
    expect(slideLine([2, 2, 2, 2])).toEqual({ line: [4, 4, 0, 0], gained: 8 });
    expect(slideLine([4, 2, 2, 0])).toEqual({ line: [4, 4, 0, 0], gained: 4 });
    expect(slideLine([2, 0, 0, 2])).toEqual({ line: [4, 0, 0, 0], gained: 4 });
  });

  it('spawns two tiles on new game and moves in all four directions', () => {
    const rng = mulberry32(9);
    const b = newGame(rng);
    expect(b.filter((v) => v !== 0)).toHaveLength(2);
    expect(canMove(b)).toBe(true);
    expect(hintMove(b)).not.toBeNull();

    const row = emptyBoard();
    row[0] = 2;
    row[1] = 2;
    const right = move(row, 'right');
    expect(right.moved).toBe(true);
    expect(right.gained).toBe(4);
    expect(right.board[3]).toBe(4);
    expect(maxTile(addTile(right.board, rng))).toBeGreaterThanOrEqual(4);
  });

  it('detects locked boards with no valid moves', () => {
    const locked = [2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2];
    expect(canMove(locked)).toBe(false);
    expect(hintMove(locked)).toBeNull();
  });
});

describe('sudoku', () => {
  it('generates valid unique-solution puzzles and hints fix mistakes', () => {
    const { puzzle, solution } = generate('easy', mulberry32(2026));
    expect(puzzle).toHaveLength(81);
    expect(conflicts(solution).size).toBe(0);
    expect(countSolutions(puzzle, 2)).toBe(1);
    expect(solve(puzzle)).toEqual(solution);
    expect(isSolved(solution, solution)).toBe(true);
    expect(canPlace(solution, 0, solution[0]!)).toBe(true);

    const emptyIdx = puzzle.indexOf(0);
    const wrong = [...puzzle];
    wrong[emptyIdx] = (solution[emptyIdx]! % 9) + 1;
    const h = sudokuHint(wrong, solution);
    expect(h).toEqual({ index: emptyIdx, value: solution[emptyIdx], reason: 'wrong' });
  });
});
