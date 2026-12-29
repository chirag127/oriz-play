'use client';

import { EraserIcon, LightbulbIcon, PencilIcon, RotateCcwIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@chirag127/oriz-ui';
import { cryptoRng, mulberry32 } from '@/lib/games/random';
import {
  boxOf,
  colOf,
  conflicts,
  type Difficulty,
  generate,
  hint,
  isSolved,
  rowOf,
} from '@/lib/games/sudoku';
import { cn } from '@chirag127/oriz-ui/lib/utils';
import { GamePanel, Segmented, Stat, Status } from './controls';

const INITIAL = generate('easy', mulberry32(2026));

export function SudokuGame() {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [puzzle, setPuzzle] = useState<number[]>(() => [...INITIAL.puzzle]);
  const [solution, setSolution] = useState<number[]>(() => [...INITIAL.solution]);
  const [grid, setGrid] = useState<number[]>(() => [...INITIAL.puzzle]);
  const [notes, setNotes] = useState<Record<number, number[]>>({});
  const [notesMode, setNotesMode] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [message, setMessage] = useState('Select an empty square and choose a digit from 1 to 9.');

  const bad = conflicts(grid);
  const solved = isSolved(grid, solution);
  const filled = grid.filter((v) => v !== 0).length;

  const startNew = useCallback((nextDiff: Difficulty) => {
    const next = generate(nextDiff, cryptoRng());
    setDifficulty(nextDiff);
    setPuzzle([...next.puzzle]);
    setSolution([...next.solution]);
    setGrid([...next.puzzle]);
    setNotes({});
    setSelected(null);
    setHintsUsed(0);
    setMessage(`Fresh ${nextDiff} Sudoku ready. Every puzzle has one unique solution.`);
  }, []);

  const enterDigit = useCallback(
    (digit: number) => {
      if (selected === null || solved) return;
      if ((puzzle[selected] ?? 0) !== 0) {
        setMessage('Given clues are locked. Pick an empty or editable square.');
        return;
      }
      if (notesMode && digit !== 0) {
        setNotes((prev) => {
          const cur = prev[selected] ?? [];
          const next = cur.includes(digit) ? cur.filter((d) => d !== digit) : [...cur, digit].sort();
          return { ...prev, [selected]: next };
        });
        return;
      }
      setGrid((prev) => {
        const next = [...prev];
        next[selected] = digit;
        if (isSolved(next, solution)) {
          setMessage('Puzzle solved! Start another round or step up the difficulty.');
        } else {
          setMessage(digit === 0 ? 'Square cleared.' : `Placed ${digit}.`);
        }
        return next;
      });
      setNotes((prev) => {
        if (!prev[selected]?.length) return prev;
        const copy = { ...prev };
        delete copy[selected];
        return copy;
      });
    },
    [notesMode, puzzle, selected, solution, solved],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (selected === null) return;
      if (event.key >= '1' && event.key <= '9') {
        event.preventDefault();
        enterDigit(Number(event.key));
      } else if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
        event.preventDefault();
        enterDigit(0);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelected((i) => (i === null ? 0 : (i + 72) % 81));
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelected((i) => (i === null ? 0 : (i + 9) % 81));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSelected((i) => (i === null ? 0 : Math.floor(i / 9) * 9 + ((i + 8) % 9)));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSelected((i) => (i === null ? 0 : Math.floor(i / 9) * 9 + ((i + 1) % 9)));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enterDigit, selected]);

  const applyHint = () => {
    const pick = hint(grid, solution);
    if (!pick) return;
    setGrid((prev) => {
      const next = [...prev];
      next[pick.index] = pick.value;
      return next;
    });
    setSelected(pick.index);
    setHintsUsed((n) => n + 1);
    setMessage(
      pick.reason === 'wrong'
        ? `Fixed row ${rowOf(pick.index) + 1}, column ${colOf(pick.index) + 1} to ${pick.value}.`
        : `Hint placed ${pick.value} in row ${rowOf(pick.index) + 1}, column ${colOf(pick.index) + 1}.`,
    );
  };

  return (
    <GamePanel className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Sudoku difficulty"
          value={difficulty}
          options={[
            { value: 'easy', label: 'Easy' },
            { value: 'medium', label: 'Medium' },
            { value: 'hard', label: 'Hard' },
          ]}
          onChange={startNew}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button"
            variant={notesMode ? 'default' : 'outline'}
            size="sm"
            aria-pressed={notesMode}
            onClick={() => setNotesMode((v) => !v)}
          >
            <PencilIcon aria-hidden="true" />
            Notes {notesMode ? 'on' : 'off'}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={applyHint} disabled={solved}>
            <LightbulbIcon aria-hidden="true" />
            Hint
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => startNew(difficulty)}>
            <RotateCcwIcon aria-hidden="true" />
            New puzzle
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:max-w-sm">
        <Stat label="Filled" value={`${filled}/81`} />
        <Stat label="Clashes" value={bad.size} />
        <Stat label="Hints" value={hintsUsed} />
      </div>

      <Status>{message}</Status>

      <fieldset className="mx-auto grid aspect-square w-full max-w-[432px] grid-cols-9 border-2 border-foreground/70 bg-background">
        <legend className="sr-only">Sudoku 9 by 9 board</legend>
        {grid.map((value, index) => {
          const r = rowOf(index);
          const c = colOf(index);
          const isGiven = (puzzle[index] ?? 0) !== 0;
          const isSelected = selected === index;
          const isPeer =
            selected !== null &&
            selected !== index &&
            (rowOf(selected) === r || colOf(selected) === c || boxOf(selected) === boxOf(index));
          const sameDigit =
            selected !== null && value !== 0 && grid[selected] === value && selected !== index;
          const isBad = bad.has(index);
          const cellNotes = notes[index] ?? [];

          return (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed 81-cell grid
              key={index}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Row ${r + 1} column ${c + 1}, ${value === 0 ? 'empty' : value}${isGiven ? ', clue' : ''}`}
              aria-pressed={isSelected}
              className={cn(
                'relative grid aspect-square place-items-center border border-border/70 text-lg tabular-nums transition-colors focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:text-xl',
                c % 3 === 2 && c !== 8 && 'border-r-2 border-r-foreground/60',
                r % 3 === 2 && r !== 8 && 'border-b-2 border-b-foreground/60',
                isGiven ? 'font-bold text-foreground' : 'font-medium text-sky-700 dark:text-sky-300',
                isPeer && 'bg-muted/50',
                sameDigit && 'bg-accent',
                isSelected && 'bg-primary text-primary-foreground',
                isBad && !isSelected && 'bg-destructive/15 text-destructive',
              )}
            >
              {value !== 0 ? (
                value
              ) : cellNotes.length > 0 ? (
                <span className="grid grid-cols-3 text-[9px] leading-tight text-muted-foreground">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <span key={d} className="w-2.5 text-center">
                      {cellNotes.includes(d) ? d : ''}
                    </span>
                  ))}
                </span>
              ) : null}
            </button>
          );
        })}
      </fieldset>

      <fieldset className="mx-auto flex max-w-[432px] flex-wrap justify-center gap-1.5">
        <legend className="sr-only">Number pad</legend>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
          <Button type="button"
            key={digit}
            variant="secondary"
            size="sm"
            className="min-w-10 text-base font-semibold tabular-nums"
            onClick={() => enterDigit(digit)}
            disabled={selected === null || solved}
          >
            {digit}
          </Button>
        ))}
        <Button type="button"
          variant="outline"
          size="sm"
          onClick={() => enterDigit(0)}
          disabled={selected === null || solved}
          aria-label="Clear selected cell"
        >
          <EraserIcon aria-hidden="true" />
          Clear
        </Button>
      </fieldset>
    </GamePanel>
  );
}
