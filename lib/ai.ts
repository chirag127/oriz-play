'use client';

// Play AI client wrapper around @chirag127/oz-ai and @chirag127/ai-settings.
// Rule (round 20 ai_kids / round 21): Learning and Play always skip Gemini and never show ads on AI screens.
import {
  type AiSettings,
  type AiSettingsStore,
  createAiSettingsStore,
  createSettingsClient,
} from '@chirag127/ai-settings';
import type { AiClient } from '@chirag127/oz-ai';

/** Returns a copy of settings with `gemini` removed and disabled for Play's kid-safe policy. */
export function stripGemini(settings: AiSettings): AiSettings {
  return {
    ...settings,
    order: settings.order.filter((id) => id !== 'gemini'),
    enabled: { ...settings.enabled, gemini: false },
    keys: { ...settings.keys, gemini: undefined },
  };
}

/** Wraps an AiSettingsStore so `createSettingsClient` never sees or calls `gemini`. */
export function createPlayAiStore(base?: AiSettingsStore): AiSettingsStore {
  const inner = base ?? createAiSettingsStore();
  return {
    get: () => stripGemini(inner.get()),
    update: (patch) => inner.update(patch),
    reset: () => inner.reset(),
    subscribe: (listener) => inner.subscribe(listener),
    connectSync: (sync) => inner.connectSync(sync),
    recordUsage: (provider) => inner.recordUsage(provider),
    usageOn: (day) => inner.usageOn(day),
    get storage() {
      return inner.storage;
    },
  };
}

export function createPlayAiClient(): AiClient & { dispose(): void } {
  const store = createPlayAiStore();
  return createSettingsClient(store);
}

/** System prompt for the Story Generator runtime AI assist (all-ages safe). */
export const STORY_SYSTEM_PROMPT =
  'You are a creative fiction writer. Write a vivid, all-ages short story opening (2 to 3 short paragraphs, under 180 words) inspired by the prompt. Keep it suitable for every age: no violence, gore, hate or adult themes. Plain prose only, no title.';
