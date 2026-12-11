// Story dice, writing prompts, would-you-rather and this-or-that.
// Data and logic migrated from chirag127/oriz-story-dice (MIT).
import lzString from 'lz-string';
import { pick, type Rng } from './random';

const { compressToEncodedURIComponent, decompressFromEncodedURIComponent } = lzString;

export interface StoryFace {
  readonly id: string;
  readonly label: string;
  readonly glyph: string;
}

export interface StoryDie {
  readonly name: string;
  readonly faces: readonly StoryFace[];
}

export const STORY_DICE: readonly StoryDie[] = [
  {
    name: 'Character',
    faces: [
      { id: 'knight', label: 'a weary knight', glyph: '♞' },
      { id: 'orphan', label: 'a clever orphan', glyph: '☺' },
      { id: 'witch', label: 'a reluctant witch', glyph: '✶' },
      { id: 'captain', label: 'a disgraced captain', glyph: '⚓' },
      { id: 'inventor', label: 'a mad inventor', glyph: '⚙' },
      { id: 'stranger', label: 'a masked stranger', glyph: '◈' },
    ],
  },
  {
    name: 'Setting',
    faces: [
      { id: 'lighthouse', label: 'a storm-battered lighthouse', glyph: '✇' },
      { id: 'market', label: 'a floating night market', glyph: '⌂' },
      { id: 'ruins', label: 'sunken ruins', glyph: '⛫' },
      { id: 'train', label: 'a train that never stops', glyph: '⇶' },
      { id: 'forest', label: 'a forest of glass trees', glyph: '⚘' },
      { id: 'station', label: 'an abandoned space station', glyph: '✦' },
    ],
  },
  {
    name: 'Object',
    faces: [
      { id: 'key', label: 'a key with no lock', glyph: '⚷' },
      { id: 'map', label: 'a map that redraws itself', glyph: '⚑' },
      { id: 'clock', label: 'a clock running backward', glyph: '⏱' },
      { id: 'letter', label: 'an unopened letter', glyph: '✉' },
      { id: 'mirror', label: 'a mirror that lies', glyph: '◫' },
      { id: 'lantern', label: 'a lantern that burns cold', glyph: '☼' },
    ],
  },
  {
    name: 'Goal',
    faces: [
      { id: 'find', label: 'must find someone lost', glyph: '⌖' },
      { id: 'escape', label: 'must escape before dawn', glyph: '↯' },
      { id: 'protect', label: 'must protect a secret', glyph: '⛨' },
      { id: 'undo', label: 'must undo a mistake', glyph: '↺' },
      { id: 'deliver', label: 'must deliver a warning', glyph: '⚐' },
      { id: 'prove', label: 'must prove the truth', glyph: '⚖' },
    ],
  },
  {
    name: 'Obstacle',
    faces: [
      { id: 'storm', label: 'a gathering storm', glyph: '☈' },
      { id: 'betrayal', label: 'a friend’s betrayal', glyph: '⚔' },
      { id: 'curse', label: 'an old curse', glyph: '☾' },
      { id: 'clock2', label: 'a shrinking deadline', glyph: '⌛' },
      { id: 'rival', label: 'a cunning rival', glyph: '♚' },
      { id: 'silence', label: 'a wall of silence', glyph: '▥' },
    ],
  },
  {
    name: 'Mood',
    faces: [
      { id: 'eerie', label: 'eerie and hushed', glyph: '☽' },
      { id: 'joyful', label: 'defiantly joyful', glyph: '☀' },
      { id: 'tense', label: 'wire-tight tense', glyph: '⚡' },
      { id: 'tender', label: 'aching and tender', glyph: '♡' },
      { id: 'absurd', label: 'gleefully absurd', glyph: '✺' },
      { id: 'melancholy', label: 'soft melancholy', glyph: '☁' },
    ],
  },
  {
    name: 'Twist',
    faces: [
      { id: 'notdead', label: 'the lost one returns', glyph: '☥' },
      { id: 'ally', label: 'the enemy is an ally', glyph: '⚜' },
      { id: 'dream', label: 'none of it was real', glyph: '☾' },
      { id: 'price', label: 'success has a price', glyph: '⚖' },
      { id: 'double', label: 'there are two of them', glyph: '⚛' },
      { id: 'gift', label: 'the curse was a gift', glyph: '❀' },
    ],
  },
  {
    name: 'Sense',
    faces: [
      { id: 'smell', label: 'the smell of rain on stone', glyph: '☁' },
      { id: 'sound', label: 'a distant bell', glyph: '♪' },
      { id: 'taste', label: 'the taste of salt', glyph: '◇' },
      { id: 'touch', label: 'cold glass underfoot', glyph: '❄' },
      { id: 'sight', label: 'light through torn cloth', glyph: '☀' },
      { id: 'quiet', label: 'a silence too complete', glyph: '○' },
    ],
  },
  {
    name: 'Wildcard',
    faces: [
      { id: 'door', label: 'a door appears', glyph: '⌸' },
      { id: 'song', label: 'a song no one wrote', glyph: '♫' },
      { id: 'guest', label: 'an uninvited guest', glyph: '☗' },
      { id: 'debt', label: 'an old debt comes due', glyph: '⛀' },
      { id: 'weather', label: 'the weather changes sides', glyph: '☂' },
      { id: 'name', label: 'someone remembers your name', glyph: '✎' },
    ],
  },
];

export const WOULD_YOU_RATHER: readonly (readonly [string, string])[] = [
  ['always know when someone is lying', 'always get away with a fib yourself'],
  ['relive the same great day forever', 'live every day new but forget it by night'],
  ['speak every language but never read', 'read every language but never speak'],
  ['be invisible for a day', 'be able to fly for a day'],
  ['have a rewind button for your life', 'have a pause button for the world'],
  ['be famous but never rich', 'be rich but never known'],
  ['teleport but only to places you have been', 'time-travel but only to watch'],
  ['always have to tell the truth', 'never be believed'],
  ['control fire but never feel warm', 'control water but never feel thirsty'],
  ['hear everyone’s thoughts for an hour', 'have everyone hear yours for a minute'],
  ['live on a houseboat', 'live in a treehouse'],
  ['talk to animals', 'talk to plants'],
  ['have a pet dragon the size of a cat', 'have a pet cat the size of a dragon'],
  ['explore the deep ocean', 'explore outer space'],
  ['eat only sweet food', 'eat only spicy food'],
  ['never need sleep', 'never need to eat'],
];

export const THIS_OR_THAT: readonly (readonly [string, string])[] = [
  ['Mountains', 'Ocean'],
  ['Sunrise', 'Sunset'],
  ['Chai', 'Coffee'],
  ['Books', 'Films'],
  ['Cats', 'Dogs'],
  ['City', 'Countryside'],
  ['Sweet', 'Savoury'],
  ['Early bird', 'Night owl'],
  ['Plan it', 'Wing it'],
  ['Window seat', 'Aisle seat'],
  ['Handwritten', 'Typed'],
  ['Rain', 'Snow'],
  ['Fiction', 'True stories'],
  ['Call', 'Text'],
  ['Comedy', 'Drama'],
  ['Spicy', 'Mild'],
  ['Cricket', 'Football'],
  ['Samosa', 'Pakora'],
];

export const PROMPT_PARTS = {
  opener: [
    'Write about the last',
    'Tell the story of the first',
    'Describe a world where',
    'Begin with a character who',
    'Imagine a town in which',
    'Open on the morning after',
  ],
  subject: [
    'lighthouse keeper on Earth',
    'fib that grew too big',
    'gravity works only on Tuesdays',
    'can taste other people’s memories',
    'everyone shares one dream',
    'the rivers learned to sing',
  ],
  turn: [
    'until a letter arrives.',
    'and it changes everything.',
    'but no one believes it.',
    'the day the sky went quiet.',
    'when the maps stopped matching.',
    'and the clocks all struck thirteen.',
  ],
} as const;

export type StoryMode = 'dice' | 'prompt' | 'wyr' | 'tot';

export type StoryRoll =
  | { readonly mode: 'dice'; readonly faces: readonly StoryFace[] }
  | { readonly mode: 'prompt'; readonly text: string }
  | { readonly mode: 'wyr' | 'tot'; readonly a: string; readonly b: string };

export const MIN_DICE = 1;
export const MAX_DICE = STORY_DICE.length;

export function clampDice(n: number): number {
  if (!Number.isFinite(n)) return 3;
  return Math.min(MAX_DICE, Math.max(MIN_DICE, Math.round(n)));
}

export function rollStory(mode: StoryMode, dieCount: number, rng: Rng): StoryRoll {
  switch (mode) {
    case 'dice':
      return { mode, faces: STORY_DICE.slice(0, clampDice(dieCount)).map((die) => pick(die.faces, rng)) };
    case 'prompt':
      return {
        mode,
        text: `${pick(PROMPT_PARTS.opener, rng)} ${pick(PROMPT_PARTS.subject, rng)} ${pick(PROMPT_PARTS.turn, rng)}`,
      };
    case 'wyr': {
      const [a, b] = pick(WOULD_YOU_RATHER, rng);
      return { mode, a, b };
    }
    case 'tot': {
      const [a, b] = pick(THIS_OR_THAT, rng);
      return { mode, a, b };
    }
  }
}

/** One line of text for a roll: used for copy, share and as the story seed. */
export function rollToText(roll: StoryRoll): string {
  switch (roll.mode) {
    case 'dice':
      return roll.faces.map((face) => face.label).join(' · ');
    case 'prompt':
      return roll.text;
    case 'wyr':
      return `Would you rather ${roll.a}, or ${roll.b}?`;
    case 'tot':
      return `${roll.a} or ${roll.b}?`;
  }
}

/** How many past rolls the Recent rolls list keeps (same as the original oriz-story-dice app). */
export const HISTORY_LIMIT = 12;

/** Adds a roll to the front of the history, drops an older identical roll and keeps at most `limit` items. */
export function pushHistory(
  history: readonly StoryRoll[],
  roll: StoryRoll,
  limit: number = HISTORY_LIMIT,
): StoryRoll[] {
  const text = rollToText(roll);
  return [roll, ...history.filter((item) => rollToText(item) !== text)].slice(0, Math.max(0, limit));
}

/** Every distinct one-line prompt the parts can build. */
export const PROMPT_COMBINATIONS =
  PROMPT_PARTS.opener.length * PROMPT_PARTS.subject.length * PROMPT_PARTS.turn.length;

/**
 * A pack of distinct one-line writing prompts, built locally from PROMPT_PARTS (no AI call).
 * Ported from the oriz-story-dice "Fresh prompt pack" box, made offline and kid-safe.
 */
export function promptPack(count: number, rng: Rng): string[] {
  const want = Math.min(PROMPT_COMBINATIONS, Math.max(0, Math.floor(Number.isFinite(count) ? count : 0)));
  const seen = new Set<string>();
  let tries = 0;
  while (seen.size < want && tries < want * 50) {
    tries += 1;
    const roll = rollStory('prompt', 1, rng);
    if (roll.mode === 'prompt') seen.add(roll.text);
  }
  return [...seen];
}

type Wire =
  | { m: 'dice'; f: string[] }
  | { m: 'prompt'; t: string }
  | { m: 'wyr' | 'tot'; a: string; b: string };

export function encodeRoll(roll: StoryRoll): string {
  let wire: Wire;
  if (roll.mode === 'dice') wire = { m: 'dice', f: roll.faces.map((face) => face.id) };
  else if (roll.mode === 'prompt') wire = { m: 'prompt', t: roll.text };
  else wire = { m: roll.mode, a: roll.a, b: roll.b };
  return compressToEncodedURIComponent(JSON.stringify(wire));
}

/** Decodes a share token. Returns null for anything malformed or unknown. */
export function decodeRoll(token: string): StoryRoll | null {
  try {
    const json = decompressFromEncodedURIComponent(token);
    if (!json) return null;
    const wire = JSON.parse(json) as Partial<Wire> & Record<string, unknown>;
    if (wire.m === 'dice' && Array.isArray(wire.f)) {
      const faces: StoryFace[] = [];
      wire.f.slice(0, MAX_DICE).forEach((id, index) => {
        const face = STORY_DICE[index]?.faces.find((f) => f.id === id);
        if (face) faces.push(face);
      });
      return faces.length > 0 ? { mode: 'dice', faces } : null;
    }
    const short = (value: unknown): string | null =>
      typeof value === 'string' && value.length > 0 && value.length <= 300 ? value : null;
    if (wire.m === 'prompt') {
      const text = short(wire.t);
      return text ? { mode: 'prompt', text } : null;
    }
    if (wire.m === 'wyr' || wire.m === 'tot') {
      const a = short(wire.a);
      const b = short(wire.b);
      return a && b ? { mode: wire.m, a, b } : null;
    }
    return null;
  } catch {
    return null;
  }
}
