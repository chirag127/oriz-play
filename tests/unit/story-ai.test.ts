import { createAiSettingsStore, defaultSettings, privacyFor } from '@chirag127/ai-settings';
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
import { clampDice, decodeRoll, encodeRoll, rollStory, rollToText } from '@/lib/games/story-dice';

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
