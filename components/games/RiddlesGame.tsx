'use client';

import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cryptoRng, mulberry32 } from '@/lib/games/random';
import { checkRiddleAnswer, pickRiddles, type Riddle, type RiddleCategory } from '@/lib/games/riddles';
import { usePlayStore } from '@/lib/store';
import { GamePanel, Segmented, Stat, Status } from './controls';

type Category = RiddleCategory | 'all';

export function RiddlesGame() {
  const [category, setCategory] = useState<Category>('all');
  const [deck, setDeck] = useState<Riddle[]>(() => pickRiddles('all', mulberry32(11)));
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<'right' | 'wrong' | 'revealed' | null>(null);
  const solved = usePlayStore((s) => s.riddlesSolved);
  const recordRiddleSolved = usePlayStore((s) => s.recordRiddleSolved);

  const riddle = deck[index % Math.max(1, deck.length)];

  const start = (next: Category) => {
    setCategory(next);
    setDeck(pickRiddles(next, cryptoRng()));
    setIndex(0);
    setGuess('');
    setShowHint(false);
    setResult(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!riddle || result === 'right' || result === 'revealed') return;
    if (checkRiddleAnswer(riddle, guess)) {
      setResult('right');
      recordRiddleSolved(riddle.id);
    } else {
      setResult('wrong');
    }
  };

  const next = () => {
    setIndex((i) => (i + 1) % Math.max(1, deck.length));
    setGuess('');
    setShowHint(false);
    setResult(null);
  };

  if (!riddle) return null;

  return (
    <GamePanel className="space-y-5">
      <Segmented
        label="Riddle category"
        value={category}
        options={[
          { value: 'all', label: 'All' },
          { value: 'classic', label: 'Classic' },
          { value: 'wordplay', label: 'Wordplay' },
          { value: 'logic', label: 'Logic' },
          { value: 'everyday', label: 'Everyday' },
        ]}
        onChange={start}
      />
      <div className="grid grid-cols-2 gap-2 sm:max-w-xs">
        <Stat label="Riddle" value={`${(index % deck.length) + 1}/${deck.length}`} />
        <Stat label="Solved ever" value={solved.length} />
      </div>

      <p className="text-lg font-semibold">{riddle.question}</p>

      <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="riddle-guess">Your answer</Label>
          <Input
            id="riddle-guess"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            autoComplete="off"
            disabled={result === 'right' || result === 'revealed'}
          />
        </div>
        <Button type="submit" disabled={!guess.trim() || result === 'right' || result === 'revealed'}>
          Check
        </Button>
      </form>

      <Status>
        {result === 'right'
          ? `Correct! ${riddle.answer}.`
          : result === 'revealed'
            ? `The answer is: ${riddle.answer}.`
            : result === 'wrong'
              ? 'Not quite. Try again, or take a hint.'
              : showHint
                ? `Hint: ${riddle.hint}`
                : 'Type your answer and press Check.'}
      </Status>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowHint(true)}
          disabled={showHint || result === 'right'}
        >
          Show hint
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setResult('revealed')}
          disabled={result === 'right'}
        >
          Reveal answer
        </Button>
        <Button variant="secondary" size="sm" onClick={next}>
          Next riddle
        </Button>
      </div>
    </GamePanel>
  );
}
