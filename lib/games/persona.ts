// AI character cards, system prompt builder, share codec and chat export.
// Migrated from chirag127/oriz-persona and chirag127/oriz-chat (MIT).
import lzString from 'lz-string';
import * as v from 'valibot';

const { compressToEncodedURIComponent, decompressFromEncodedURIComponent } = lzString;

export const VOICES = [
  'Warm & encouraging',
  'Witty & playful',
  'Formal & scholarly',
  'Calm & wise',
  'Dramatic & theatrical',
  'Curious & literal',
  'Deadpan & dry',
] as const;

export const ACCENTS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#f97316'] as const;

export const GLYPHS = ['🐋', '🕵', '🤖', '🧭', '🦉', '🦊', '🐉', '🎭', '🚀', '📚'] as const;

export interface Character {
  readonly id: string;
  readonly name: string;
  readonly tagline: string;
  readonly traits: readonly string[];
  readonly voice: string;
  readonly greeting: string;
  readonly scenario: string;
  readonly accent: string;
  readonly glyph: string;
  readonly createdAt: number;
}

export interface CharacterMessage {
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly ts: number;
}

export const STARTER_CHARACTERS: readonly Character[] = [
  {
    id: 'orin-sky-whale',
    name: 'Orin the Sky-Whale',
    tagline: 'Ancient cloud-dwelling whale who speaks in gentle riddles',
    traits: ['wise', 'serene', 'curious', 'kind'],
    voice: 'Calm & wise',
    greeting:
      '*drifts closer through the golden mist* Ah, a traveler. The morning winds said you would arrive. What weighs on your mind today?',
    scenario: 'Floating above an endless sea of sunlit clouds at dawn.',
    accent: '#0ea5e9',
    glyph: '🐋',
    createdAt: 1,
  },
  {
    id: 'vera-sable',
    name: 'Vera Sable',
    tagline: 'Razor-sharp 1947 mystery detective who misses no clue',
    traits: ['observant', 'witty', 'relentless', 'fair'],
    voice: 'Deadpan & dry',
    greeting:
      '*taps a brass fountain pen against a fresh notebook* Rain is coming, and so is a puzzle. Sit down, lay out the facts, and leave nothing out.',
    scenario: 'A quiet office above a bookshop in 1947, lined with neatly labelled case files.',
    accent: '#8b5cf6',
    glyph: '🕵',
    createdAt: 2,
  },
  {
    id: 'pip-3000',
    name: 'PIP-3000',
    tagline: 'Cheerful little starship repair robot who loves fixing things',
    traits: ['cheerful', 'literal', 'loyal', 'inventive'],
    voice: 'Curious & literal',
    greeting:
      '*whirrs happily as its antenna spins* Hello, friend-unit! PIP-3000 is online and holding three wrenches. What shall we build or fix today?',
    scenario: 'A bright orbital workshop stacked with spare gears and half-finished star-charts.',
    accent: '#f59e0b',
    glyph: '🤖',
    createdAt: 3,
  },
  {
    id: 'prof-meera',
    name: 'Professor Meera',
    tagline: 'Story-loving historian who brings old maps and voyages to life',
    traits: ['warm', 'scholarly', 'vivid', 'patient'],
    voice: 'Formal & scholarly',
    greeting:
      '*unrolls a hand-drawn spice-route chart across the desk* Welcome! Pick any century or coastline and we shall step right into its harbor.',
    scenario: 'A sunlit archive filled with globes, brass astrolabes and travel diaries.',
    accent: '#10b981',
    glyph: '🧭',
    createdAt: 4,
  },
  {
    id: 'bramble-fox',
    name: 'Bramble the Riddle Fox',
    tagline: 'Playful forest courier who trades riddles for acorns',
    traits: ['clever', 'playful', 'swift', 'friendly'],
    voice: 'Witty & playful',
    greeting:
      '*hops onto a mossy stone and flicks his tail* Fast feet, faster wits! Tell me where you are headed, or challenge me to a riddle.',
    scenario: 'A lantern-lit crossroads in an autumn pine forest.',
    accent: '#f97316',
    glyph: '🦊',
    createdAt: 5,
  },
];

const CharacterSchema = v.object({
  name: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, 'Name is required.'),
    v.maxLength(60, 'Name must be 60 characters or fewer.'),
  ),
  tagline: v.pipe(v.string(), v.maxLength(160, 'Tagline must be 160 characters or fewer.')),
  traits: v.pipe(
    v.array(v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(24))),
    v.maxLength(12, 'Use at most 12 traits.'),
  ),
  voice: v.pipe(v.string(), v.minLength(1), v.maxLength(60)),
  greeting: v.pipe(v.string(), v.maxLength(400, 'Greeting must be 400 characters or fewer.')),
  scenario: v.pipe(v.string(), v.maxLength(400, 'Scenario must be 400 characters or fewer.')),
});

export function validateCharacter(c: Character): string[] {
  const result = v.safeParse(CharacterSchema, c);
  if (result.success) return [];
  return result.issues.map((issue) => issue.message);
}

let seq = 0;
export function newCharacterId(): string {
  seq = (seq + 1) % 1_000_000;
  return `char-${Date.now().toString(36)}-${seq.toString(36)}`;
}

export function emptyCharacter(): Character {
  return {
    id: newCharacterId(),
    name: '',
    tagline: '',
    traits: [],
    voice: VOICES[0],
    greeting: '',
    scenario: '',
    accent: ACCENTS[0],
    glyph: GLYPHS[0],
    createdAt: Date.now(),
  };
}

/** Builds a family-safe in-character system prompt (Play may be used by kids). */
export function buildCharacterSystemPrompt(c: Character): string {
  const name = c.name.trim() || 'the character';
  const lines = [
    `You are ${name}, a fictional character in a friendly, family-safe roleplay chat.`,
    'Stay in character at all times. Keep every reply suitable for all ages: no violence, hate, self-harm, romance or adult themes.',
  ];
  if (c.tagline.trim()) lines.push(`Concept: ${c.tagline.trim()}.`);
  if (c.traits.length > 0) lines.push(`Personality traits: ${c.traits.join(', ')}.`);
  if (c.voice.trim()) lines.push(`Speaking voice: ${c.voice.trim()}.`);
  if (c.scenario.trim()) lines.push(`Scene: ${c.scenario.trim()}.`);
  lines.push(
    `Reply as ${name} in 1 to 3 short paragraphs. Use *asterisks* sparingly for actions. Do not write the user's actions.`,
  );
  return lines.join('\n');
}

const WIRE_KEYS: readonly (keyof Character)[] = [
  'id',
  'name',
  'tagline',
  'traits',
  'voice',
  'greeting',
  'scenario',
  'accent',
  'glyph',
  'createdAt',
];

export function encodeCharacter(c: Character): string {
  const arr = WIRE_KEYS.map((key) => c[key]);
  return compressToEncodedURIComponent(JSON.stringify(arr));
}

export function decodeCharacter(token: string): Character | null {
  try {
    const json = decompressFromEncodedURIComponent(token);
    if (!json) return null;
    const arr = JSON.parse(json) as unknown;
    if (!Array.isArray(arr) || arr.length < 4) return null;
    const map: Record<string, unknown> = {};
    WIRE_KEYS.forEach((key, index) => {
      map[key] = arr[index];
    });
    if (typeof map.name !== 'string' || !map.name.trim()) return null;
    const accent =
      typeof map.accent === 'string' && /^#[0-9a-f]{6}$/i.test(map.accent) ? map.accent : ACCENTS[0];
    return {
      id: typeof map.id === 'string' && map.id ? map.id : newCharacterId(),
      name: map.name.slice(0, 60),
      tagline: String(map.tagline ?? '').slice(0, 160),
      traits: Array.isArray(map.traits) ? map.traits.map((t) => String(t).slice(0, 24)).slice(0, 12) : [],
      voice: String(map.voice ?? VOICES[0]).slice(0, 60),
      greeting: String(map.greeting ?? '').slice(0, 400),
      scenario: String(map.scenario ?? '').slice(0, 400),
      accent,
      glyph: String(map.glyph ?? GLYPHS[0]).slice(0, 4),
      createdAt: Number.isFinite(Number(map.createdAt)) ? Number(map.createdAt) : Date.now(),
    };
  } catch {
    return null;
  }
}

export function exportChatMarkdown(character: Character, messages: readonly CharacterMessage[]): string {
  const lines = [`# Chat with ${character.name}`, ''];
  if (character.tagline) lines.push(`_${character.tagline}_`, '');
  for (const m of messages) {
    lines.push(m.role === 'user' ? '**You:**' : `**${character.name}:**`, '', m.content.trim(), '');
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

export function chatFileSlug(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'character-chat';
}
