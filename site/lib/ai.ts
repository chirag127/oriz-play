'use client';

// Play AI client wrapper around @chirag127/oriz-ai and @chirag127/oriz-ai-settings.
// Rule (round 20 ai_kids / round 21): Learning and Play always skip Gemini and never show ads on AI screens.
import {
  type AiFeature,
  type AiSettings,
  type AiSettingsStore,
  createAiSettingsStore,
  createSettingsClient,
  privacyFor,
  strictestPrivacy,
} from '@chirag127/oriz-ai-settings';
import type { AiClient } from '@chirag127/oriz-ai';

/** Story opening helper: the prompt is only the dice roll, so every tier in the default chain may answer. */
export const STORY_OPENING_FEATURE = {
  id: 'play.story-opening',
  label: 'Play: story opening helper',
} as const satisfies AiFeature;

/**
 * AI Character chat: players type free text (often children), which may hold personal details.
 * Floor `no-log` skips tiers that may log prompts (gpt4free, GrexLabs, AI Horde).
 */
export const CHARACTER_CHAT_FEATURE = {
  id: 'play.character-chat',
  label: 'Play: AI Character chat',
  floor: 'no-log',
} as const satisfies AiFeature;

/** Every runtime AI feature in Play, for the shared settings page (`AiSettingsPanel features`). */
export const PLAY_AI_FEATURES: readonly AiFeature[] = [STORY_OPENING_FEATURE, CHARACTER_CHAT_FEATURE];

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
    exportJson: (opts) => inner.exportJson(opts),
    importJson: (text) => inner.importJson(text),
    get storage() {
      return inner.storage;
    },
  };
}

export type PlayAiClient = AiClient & { dispose(): void };

/**
 * A Play AI client for one feature. Every request carries the feature's privacy level: the user's choice from the
 * shared settings page, never looser than the feature's floor (or a stricter level the caller passes).
 */
export function createPlayAiClient(feature: AiFeature, base?: AiSettingsStore): PlayAiClient {
  const store = createPlayAiStore(base);
  const client = createSettingsClient(store);
  const chat = client.chat.bind(client);
  return Object.assign(client, {
    chat: (req: Parameters<AiClient['chat']>[0]) =>
      chat({
        ...req,
        privacy: strictestPrivacy(req.privacy, privacyFor(store.get(), feature.id, feature.floor)),
      }),
  });
}

/** System prompt for the Story Generator runtime AI assist (all-ages safe). */
export const STORY_SYSTEM_PROMPT =
  'You are a creative fiction writer. Write a vivid, all-ages short story opening (2 to 3 short paragraphs, under 180 words) inspired by the prompt. Keep it suitable for every age: no violence, gore, hate or adult themes. Plain prose only, no title.';
