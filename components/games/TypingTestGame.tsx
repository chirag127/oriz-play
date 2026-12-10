'use client';

import { RotateCcwIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cryptoRng } from '@/lib/games/random';
import { charStatuses, computeStats, pickPassage, type TypingPassage } from '@/lib/games/typing-test';
import { usePlayStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { GamePanel, Stat, Status } from './controls';

export function TypingTestGame() {
  const [passage, setPassage] = useState<TypingPassage>(() => pickPassage(() => 0));
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const bestWpm = usePlayStore((s) => s.bestWpm);
  const recordWpm = usePlayStore((s) => s.recordWpm);

  const elapsedMs = startedAt !== null && now !== null ? Math.max(0, now - startedAt) : 0;
  const stats = computeStats(passage.text, typed, elapsedMs);
  const statuses = charStatuses(passage.text, typed);

  useEffect(() => {
    if (startedAt === null || stats.completed) return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [startedAt, stats.completed]);

  const handleChange = (value: string) => {
    if (stats.completed) return;
    const clamped = value.slice(0, passage.text.length);
    const ts = Date.now();
    if (startedAt === null && clamped.length > 0) {
      setStartedAt(ts);
    }
    setNow(ts);
    setTyped(clamped);
    if (clamped.length >= passage.text.length) {
      const finalStats = computeStats(passage.text, clamped, startedAt === null ? 1000 : ts - startedAt);
      if (finalStats.accuracy >= 80) recordWpm(finalStats.wpm);
    }
  };

  const reset = (nextPassage = passage) => {
    setPassage(nextPassage);
    setTyped('');
    setStartedAt(null);
    setNow(null);
    inputRef.current?.focus();
  };

  return (
    <GamePanel className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-medium text-muted-foreground">Passage: {passage.title}</div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => reset(passage)}>
            <RotateCcwIcon aria-hidden="true" />
            Restart
          </Button>
          <Button variant="secondary" size="sm" onClick={() => reset(pickPassage(cryptoRng(), passage.id))}>
            Next passage
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Net WPM" value={stats.wpm} />
        <Stat label="Accuracy" value={`${stats.accuracy}%`} />
        <Stat label="Time" value={`${Math.floor(elapsedMs / 1000)}s`} />
        <Stat label="Best WPM" value={Math.max(bestWpm, stats.completed ? stats.wpm : 0)} />
      </div>

      <Status>
        {stats.completed
          ? `Done! ${stats.wpm} WPM at ${stats.accuracy}% accuracy (${stats.wrongChars} typo${stats.wrongChars === 1 ? '' : 's'}).`
          : startedAt === null
            ? 'Start typing below to begin the timer.'
            : `${stats.totalTyped} of ${passage.text.length} characters typed.`}
      </Status>

      <section
        aria-label="Target passage"
        className="rounded-lg border bg-muted/40 p-4 font-mono text-base leading-relaxed select-none sm:text-lg"
      >
        {passage.text.split('').map((ch, index) => {
          const st = statuses[index];
          const isCursor = index === typed.length && !stats.completed;
          return (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed character positions in target passage
              key={index}
              className={cn(
                st === 'correct' && 'text-emerald-700 dark:text-emerald-400',
                st === 'wrong' && 'rounded-xs bg-destructive/20 text-destructive underline',
                st === 'pending' && 'text-muted-foreground',
                isCursor && 'bg-primary text-primary-foreground',
              )}
            >
              {ch}
            </span>
          );
        })}
      </section>

      <div className="space-y-1.5">
        <Label htmlFor="typing-input">Type the passage here</Label>
        <Textarea
          ref={inputRef}
          id="typing-input"
          rows={3}
          value={typed}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Click here and start typing..."
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className="font-mono text-base"
        />
      </div>
    </GamePanel>
  );
}
