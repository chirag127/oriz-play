'use client';

import { AiAssist } from '@chirag127/ai-settings';
import { AiNotice } from '@chirag127/oz-ai/react';
import { CopyIcon, DicesIcon, Share2Icon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { STORY_OPENING_FEATURE, STORY_SYSTEM_PROMPT } from '@/lib/ai';
import { cryptoRng, mulberry32 } from '@/lib/games/random';
import {
  clampDice,
  decodeRoll,
  encodeRoll,
  MAX_DICE,
  MIN_DICE,
  promptPack,
  pushHistory,
  rollStory,
  rollToText,
  STORY_DICE,
  type StoryMode,
  type StoryRoll,
} from '@/lib/games/story-dice';
import { GamePanel, Segmented, Status } from './controls';
import { useAiPlay } from './useAiPlay';

const INITIAL = rollStory('dice', 3, mulberry32(3));

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function StoryDiceGame() {
  const [mode, setMode] = useState<StoryMode>('dice');
  const [dice, setDice] = useState(3);
  const [roll, setRoll] = useState<StoryRoll>(INITIAL);
  const [story, setStory] = useState('');
  const [message, setMessage] = useState('Tap Roll for a new set of story sparks.');
  const [history, setHistory] = useState<StoryRoll[]>([]);
  const [pack, setPack] = useState<string[]>([]);
  const client = useAiPlay(STORY_OPENING_FEATURE);

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('r');
    const shared = token ? decodeRoll(token) : null;
    if (shared) {
      setMode(shared.mode);
      if (shared.mode === 'dice') setDice(shared.faces.length);
      setRoll(shared);
      setMessage('Loaded a shared roll.');
    }
  }, []);

  const doRoll = (nextMode = mode, count = dice) => {
    const next = rollStory(nextMode, count, cryptoRng());
    setMode(nextMode);
    setRoll(next);
    setHistory((past) => pushHistory(past, next));
    setMessage('Rolled.');
  };

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}?r=${encodeRoll(roll)}`;
    setMessage((await copyText(url)) ? 'Share link copied.' : `Share link: ${url}`);
  };

  return (
    <div className="space-y-6">
      <GamePanel className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Story mode"
            value={mode}
            options={[
              { value: 'dice', label: 'Story dice' },
              { value: 'prompt', label: 'Prompt' },
              { value: 'wyr', label: 'Would you rather' },
              { value: 'tot', label: 'This or that' },
            ]}
            onChange={(next) => doRoll(next)}
          />
          {mode === 'dice' && (
            <div className="flex items-center gap-2">
              <Label htmlFor="dice-count">Dice</Label>
              <input
                id="dice-count"
                type="range"
                min={MIN_DICE}
                max={MAX_DICE}
                value={dice}
                onChange={(e) => {
                  const n = clampDice(Number(e.target.value));
                  setDice(n);
                  doRoll('dice', n);
                }}
                className="w-32 accent-primary"
              />
              <span className="w-4 text-sm tabular-nums">{dice}</span>
            </div>
          )}
        </div>

        {roll.mode === 'dice' ? (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {roll.faces.map((face, i) => (
              <li
                key={`${face.id}-${STORY_DICE[i]?.name}`}
                className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 bg-background p-2 text-center"
              >
                <span className="text-3xl" aria-hidden="true">
                  {face.glyph}
                </span>
                <span className="text-xs text-muted-foreground">{STORY_DICE[i]?.name}</span>
                <span className="text-sm font-medium leading-tight">{face.label}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border-2 bg-background p-5 text-xl font-semibold">{rollToText(roll)}</p>
        )}

        <Status>{message}</Status>

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => doRoll()}>
            <DicesIcon aria-hidden="true" />
            Roll
          </Button>
          <Button
            variant="outline"
            onClick={async () => setMessage((await copyText(rollToText(roll))) ? 'Copied.' : 'Copy failed.')}
          >
            <CopyIcon aria-hidden="true" />
            Copy
          </Button>
          <Button variant="outline" onClick={share}>
            <Share2Icon aria-hidden="true" />
            Share link
          </Button>
        </div>
      </GamePanel>

      <GamePanel className="space-y-3">
        <h2 className="text-lg font-semibold">Story pad</h2>
        <p className="text-sm text-muted-foreground">
          Write your own opening, or let AI draft one from the roll above.
        </p>
        <Label htmlFor="story-pad" className="sr-only">
          Story pad
        </Label>
        <Textarea
          id="story-pad"
          rows={7}
          value={story}
          onChange={(e) => setStory(e.target.value)}
          placeholder="Once upon a time..."
        />
        <div className="flex flex-wrap items-center gap-2">
          {client ? (
            <AiAssist
              client={client}
              instruction={STORY_SYSTEM_PROMPT}
              value={`Story sparks: ${rollToText(roll)}`}
              onFill={setStory}
              label="AI assist: draft an opening"
            />
          ) : (
            <span className="text-sm text-muted-foreground">Loading AI assist…</span>
          )}
        </div>
        <AiNotice />
      </GamePanel>

      <GamePanel className="space-y-3">
        <h2 className="text-lg font-semibold">Prompt pack</h2>
        <p className="text-sm text-muted-foreground">
          Five different writing prompts at once, made on your device.
        </p>
        <Button variant="outline" onClick={() => setPack(promptPack(5, cryptoRng()))}>
          <DicesIcon aria-hidden="true" />
          Make 5 prompts
        </Button>
        {pack.length > 0 && (
          <ol className="list-decimal space-y-1 pl-5 text-sm" aria-label="Prompt pack">
            {pack.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        )}
      </GamePanel>

      {history.length > 0 && (
        <GamePanel className="space-y-3">
          <h2 className="text-lg font-semibold">Recent rolls</h2>
          <ul className="space-y-1 text-sm" aria-label="Recent rolls">
            {history.map((item) => {
              const line = rollToText(item);
              return (
                <li key={line} className="rounded-md border bg-background px-3 py-2">
                  {line}
                </li>
              );
            })}
          </ul>
        </GamePanel>
      )}
    </div>
  );
}
