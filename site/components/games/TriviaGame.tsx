'use client';

import { RotateCcwIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@chirag127/oriz-ui';
import { cryptoRng, mulberry32 } from '@/lib/games/random';
import { buildQuiz, type TriviaCategory, type TriviaQuestion } from '@/lib/games/trivia';
import { usePlayStore } from '@/lib/store';
import { cn } from '@chirag127/oriz-ui/lib/utils';
import { GamePanel, Segmented, Stat, Status } from './controls';

type Category = TriviaCategory | 'all';
const ROUND_SIZE = 8;

const CATEGORIES: readonly { value: Category; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'science', label: 'Science' },
  { value: 'india', label: 'India' },
  { value: 'world', label: 'World' },
  { value: 'tech', label: 'Tech' },
  { value: 'nature', label: 'Nature' },
  { value: 'history', label: 'History' },
];

export function TriviaGame() {
  const [category, setCategory] = useState<Category>('all');
  const [questions, setQuestions] = useState<TriviaQuestion[]>(() =>
    buildQuiz('all', ROUND_SIZE, mulberry32(7)),
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const best = usePlayStore((s) => s.triviaBestScore);
  const recordTriviaScore = usePlayStore((s) => s.recordTriviaScore);

  const done = index >= questions.length;
  const question = questions[index];

  const start = (next: Category) => {
    setCategory(next);
    setQuestions(buildQuiz(next, ROUND_SIZE, cryptoRng()));
    setIndex(0);
    setPicked(null);
    setScore(0);
  };

  const choose = (choice: number) => {
    if (!question || picked !== null) return;
    setPicked(choice);
    if (choice === question.answerIndex) setScore((s) => s + 1);
  };

  const nextQuestion = () => {
    const nextIndex = index + 1;
    setIndex(nextIndex);
    setPicked(null);
    if (nextIndex >= questions.length) recordTriviaScore(score);
  };

  return (
    <GamePanel className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Trivia category" value={category} options={CATEGORIES} onChange={start} />
        <Button type="button" variant="outline" size="sm" onClick={() => start(category)}>
          <RotateCcwIcon aria-hidden="true" />
          New round
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:max-w-sm">
        <Stat label="Question" value={`${Math.min(index + 1, questions.length)}/${questions.length}`} />
        <Stat label="Score" value={score} />
        <Stat label="Best" value={Math.max(best, done ? score : 0)} />
      </div>

      {done ? (
        <div className="space-y-3">
          <Status>
            Round over: {score} of {questions.length} correct.
          </Status>
          <Button type="button" onClick={() => start(category)}>Play another round</Button>
        </div>
      ) : question ? (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">{question.question}</h2>
          <fieldset className="grid min-w-0 gap-2 sm:grid-cols-2">
            <legend className="sr-only">Answer choices</legend>
            {question.choices.map((choice, i) => {
              const isAnswer = i === question.answerIndex;
              const isPicked = i === picked;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => choose(i)}
                  disabled={picked !== null}
                  aria-pressed={isPicked}
                  className={cn(
                    'rounded-lg border p-3 text-left font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                    picked === null && 'hover:bg-muted',
                    picked !== null && isAnswer && 'border-emerald-700 bg-emerald-700 text-white',
                    picked !== null &&
                      isPicked &&
                      !isAnswer &&
                      'border-destructive bg-destructive/15 text-destructive',
                  )}
                >
                  {choice}
                </button>
              );
            })}
          </fieldset>
          <Status>
            {picked === null
              ? 'Pick one answer.'
              : `${picked === question.answerIndex ? 'Correct!' : `Not quite. The answer is ${question.choices[question.answerIndex]}.`} ${question.fact}`}
          </Status>
          {picked !== null && (
            <Button type="button" onClick={nextQuestion}>
              {index + 1 >= questions.length ? 'See score' : 'Next question'}
            </Button>
          )}
        </div>
      ) : null}
    </GamePanel>
  );
}
