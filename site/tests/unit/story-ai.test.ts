import { createAiSettingsStore, defaultSettings, privacyFor } from '@chirag127/oriz-ai-settings';
import { describe, expect, it } from 'vitest';
import {
  CHARACTER_CHAT_FEATURE,
  createPlayAiStore,
  PLAY_AI_FEATURES,
  STORY_OPENING_FEATURE,
  stripGemini,
} from '@/lib/ai';
import {
  buildCharacterSystemPrompt,
  chatFileSlug,
  decodeCharacter,
  emptyCharacter,
  encodeCharacter,
  exportChatMarkdown,
  STARTER_CHARACTERS,
  validateCharacter,
} from '@/lib/games/persona';
import { mulberry32 } from '@/lib/games/random';
import {
  clampDice,
  decodeRoll,
  encodeRoll,
  HISTORY_LIMIT,
  PROMPT_COMBINATIONS,
  PROMPT_PARTS,
  promptPack,
  pushHistory,
  rollStory,
  rollToText,
  STORY_DICE,
  type StoryRoll,
  THIS_OR_THAT,
  WOULD_YOU_RATHER,
} from '@/lib/games/story-dice';

describe('story-dice rolls (ported from oriz-story-dice)', () => {
  it('gives one face per die, each from its own die, for every count', () => {
    const rng = mulberry32(7);
    for (let n = 1; n <= STORY_DICE.length; n += 1) {
      const rolled = rollStory('dice', n, rng);
      if (rolled.mode !== 'dice') throw new Error('expected dice');
      expect(rolled.faces).toHaveLength(n);
      rolled.faces.forEach((face, i) => {
        expect(STORY_DICE[i]?.faces.some((f) => f.id === face.id)).toBe(true);
      });
    }
  });

  it('pulls dilemmas and pairs from their pools and formats them', () => {
    const rng = mulberry32(11);
    const wyr = rollStory('wyr', 1, rng);
    const tot = rollStory('tot', 1, rng);
    if (wyr.mode !== 'wyr' || tot.mode !== 'tot') throw new Error('wrong mode');
    expect(WOULD_YOU_RATHER.some(([a, b]) => a === wyr.a && b === wyr.b)).toBe(true);
    expect(THIS_OR_THAT.some(([a, b]) => a === tot.a && b === tot.b)).toBe(true);
    expect(rollToText({ mode: 'wyr', a: 'X', b: 'Y' })).toBe('Would you rather X, or Y?');
    expect(rollToText({ mode: 'tot', a: 'X', b: 'Y' })).toBe('X or Y?');
  });

  it('rejects share tokens with empty or oversized text', () => {
    expect(decodeRoll(encodeRoll({ mode: 'prompt', text: 'x'.repeat(301) }))).toBeNull();
    expect(decodeRoll(encodeRoll({ mode: 'tot', a: '', b: 'Y' }))).toBeNull();
    expect(decodeRoll('')).toBeNull();
  });
});

describe('story-dice recent rolls', () => {
  it('puts the newest roll first, drops duplicates and caps the list', () => {
    const a: StoryRoll = { mode: 'tot', a: 'Cats', b: 'Dogs' };
    const b: StoryRoll = { mode: 'tot', a: 'Rain', b: 'Snow' };
    let history = pushHistory([], a);
    history = pushHistory(history, b);
    history = pushHistory(history, a);
    expect(history.map(rollToText)).toEqual(['Cats or Dogs?', 'Rain or Snow?']);

    let many: StoryRoll[] = [];
    for (let i = 0; i < HISTORY_LIMIT + 5; i += 1)
      many = pushHistory(many, { mode: 'prompt', text: `Prompt ${i}` });
    expect(many).toHaveLength(HISTORY_LIMIT);
    expect(rollToText(many[0]!)).toBe(`Prompt ${HISTORY_LIMIT + 4}`);
  });
});

describe('story-dice prompt pack', () => {
  it('builds distinct prompts from the local parts only', () => {
    const pack = promptPack(5, mulberry32(42));
    expect(pack).toHaveLength(5);
    expect(new Set(pack).size).toBe(5);
    for (const line of pack) {
      expect(PROMPT_PARTS.opener.some((o) => line.startsWith(o))).toBe(true);
      expect(PROMPT_PARTS.turn.some((t) => line.endsWith(t))).toBe(true);
    }
  });

  it('is repeatable with a seed and clamps odd counts', () => {
    expect(promptPack(5, mulberry32(9))).toEqual(promptPack(5, mulberry32(9)));
    expect(promptPack(0, mulberry32(1))).toEqual([]);
    expect(promptPack(Number.NaN, mulberry32(1))).toEqual([]);
    expect(promptPack(10_000, mulberry32(1)).length).toBeLessThanOrEqual(PROMPT_COMBINATIONS);
  });
});

describe('story-dice', () => {
  it('clamps dice count and round-trips encoded share tokens across all modes', () => {
    expect(clampDice(0)).toBe(1);
    expect(clampDice(99)).toBe(9);
    expect(clampDice(Number.NaN)).toBe(3);

    const rng = mulberry32(123);
    for (const mode of ['dice', 'prompt', 'wyr', 'tot'] as const) {
      const rolled = rollStory(mode, 5, rng);
      expect(rollToText(rolled).length).toBeGreaterThan(5);
      const token = encodeRoll(rolled);
      expect(decodeRoll(token)).toEqual(rolled);
    }
    expect(decodeRoll('not-a-valid-token')).toBeNull();
  });
});

describe('persona / AI characters', () => {
  it('validates characters, builds family-safe system prompts, round-trips share tokens and exports Markdown', () => {
    const blank = emptyCharacter();
    expect(validateCharacter(blank)).toContain('Name is required.');

    const starter = STARTER_CHARACTERS[0]!;
    expect(validateCharacter(starter)).toEqual([]);

    const prompt = buildCharacterSystemPrompt(starter);
    expect(prompt).toContain(starter.name);
    expect(prompt).toContain('family-safe');

    const decoded = decodeCharacter(encodeCharacter(starter));
    expect(decoded).toEqual(starter);
    expect(decodeCharacter('bad')).toBeNull();

    const md = exportChatMarkdown(starter, [
      { role: 'user', content: 'Hello!', ts: 1 },
      { role: 'assistant', content: 'Greetings, traveler.', ts: 2 },
    ]);
    expect(md).toContain(`# Chat with ${starter.name}`);
    expect(md).toContain('**You:**');
    expect(chatFileSlug('Orin the Sky-Whale!')).toBe('orin-the-sky-whale');
  });

  it('always strips Gemini from Play AI settings', () => {
    const base = defaultSettings();
    const withGemini = {
      ...base,
      enabled: { ...base.enabled, gemini: true },
      keys: { ...base.keys, gemini: 'test-key' },
    };
    const cleaned = stripGemini(withGemini);
    expect(cleaned.order).not.toContain('gemini');
    expect(cleaned.enabled.gemini).toBe(false);
    expect(cleaned.keys.gemini).toBeUndefined();
  });

  it('declares one AI feature per runtime AI screen, with a no-log floor for free-text character chat', () => {
    expect(PLAY_AI_FEATURES.map((f) => f.id)).toEqual(['play.story-opening', 'play.character-chat']);
    const base = defaultSettings();
    expect(privacyFor(base, CHARACTER_CHAT_FEATURE.id, CHARACTER_CHAT_FEATURE.floor)).toBe('no-log');
    // The user can only make it stricter, never looser than the floor.
    const looser = { ...base, featurePrivacy: { [CHARACTER_CHAT_FEATURE.id]: 'any' as const } };
    expect(privacyFor(looser, CHARACTER_CHAT_FEATURE.id, CHARACTER_CHAT_FEATURE.floor)).toBe('no-log');
    const stricter = { ...base, featurePrivacy: { [CHARACTER_CHAT_FEATURE.id]: 'local' as const } };
    expect(privacyFor(stricter, CHARACTER_CHAT_FEATURE.id, CHARACTER_CHAT_FEATURE.floor)).toBe('local');
    expect(privacyFor(base, STORY_OPENING_FEATURE.id)).toBe('any');
  });

  it('keeps the Play store wrapper complete (export and import pass through, Gemini stays stripped)', () => {
    const store = createPlayAiStore(createAiSettingsStore({ storage: null }));
    store.update({ enabled: { gemini: true } });
    expect(store.get().enabled.gemini).toBe(false);
    expect(JSON.parse(store.exportJson()).format).toBe('oz-ai-settings');
    expect(() => store.importJson(store.exportJson())).not.toThrow();
  });
});
