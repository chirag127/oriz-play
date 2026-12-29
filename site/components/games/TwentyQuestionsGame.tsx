'use client';

import { RotateCcwIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@chirag127/oriz-ui';
import {
  type Answer,
  computeTurn,
  type HistoryStep,
  QUESTIONS,
  SUBJECTS,
} from '@/lib/games/twenty-questions';
import { GamePanel, Stat, Status } from './controls';

const GROUPS = ['Animal', 'Food', 'Object', 'Place'] as const;

export function TwentyQuestionsGame() {
  const [history, setHistory] = useState<HistoryStep[]>([]);
  const [verdict, setVerdict] = useState<'right' | 'wrong' | null>(null);
  const turn = computeTurn(history);

  const answer = (value: Answer) => {
    const question = turn.question;
    if (!question) return;
    setHistory((h) => [...h, { key: question.key, answer: value }]);
  };

  const reset = () => {
    setHistory([]);
    setVerdict(null);
  };

  const questionText = (key: string) => QUESTIONS.find((q) => q.key === key)?.text ?? key;

  return (
    <GamePanel className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Questions" value={`${turn.askedCount}/20`} />
          <Stat label="Still possible" value={turn.candidates.length} />
        </div>
        <Button type="button" variant="outline" size="sm" onClick={reset}>
          <RotateCcwIcon aria-hidden="true" />
          Start over
        </Button>
      </div>

      {turn.question ? (
        <div className="space-y-3">
          <p className="text-lg font-semibold">{turn.question.text}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => answer('yes')}>Yes</Button>
            <Button type="button" variant="secondary" onClick={() => answer('no')}>
              No
            </Button>
            <Button type="button" variant="outline" onClick={() => answer('unsure')}>
              Not sure
            </Button>
          </div>
          <Status>Think of one item from the list below, then answer.</Status>
        </div>
      ) : (
        <div className="space-y-3">
          <Status>
            {turn.guess
              ? verdict === 'right'
                ? `Got it: ${turn.guess.name}!`
                : verdict === 'wrong'
                  ? 'You win this round. Start over to play again.'
                  : `Is it: ${turn.guess.name}?`
              : 'Nothing on the list matches those answers. Start over and try again.'}
          </Status>
          {turn.guess && verdict === null && (
            <div className="flex gap-2">
              <Button type="button" onClick={() => setVerdict('right')}>Yes, that is it</Button>
              <Button type="button" variant="secondary" onClick={() => setVerdict('wrong')}>
                No
              </Button>
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <details className="rounded-lg border p-3">
          <summary className="cursor-pointer font-medium">Your answers ({history.length})</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            {history.map((step) => (
              <li key={step.key}>
                {questionText(step.key)}{' '}
                <strong>{step.answer === 'unsure' ? 'Not sure' : step.answer}</strong>
              </li>
            ))}
          </ol>
        </details>
      )}

      <section aria-labelledby="tq-list" className="space-y-2">
        <h2 id="tq-list" className="text-base font-semibold">
          Things I know ({SUBJECTS.length})
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {GROUPS.map((group) => (
            <div key={group}>
              <h3 className="text-sm font-medium text-muted-foreground">{group}</h3>
              <p className="text-sm">
                {SUBJECTS.filter((s) => s.group === group)
                  .map((s) => s.name)
                  .join(', ')}
              </p>
            </div>
          ))}
        </div>
      </section>
    </GamePanel>
  );
}
