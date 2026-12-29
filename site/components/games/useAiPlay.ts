'use client';

import type { AiFeature } from '@chirag127/oriz-ai-settings';
import type { AiClient } from '@chirag127/oriz-ai';
import { useEffect, useState } from 'react';
import { createPlayAiClient, type PlayAiClient } from '@/lib/ai';

/**
 * The Play AI client for one feature (Gemini skipped, feature privacy floor applied).
 * Created after mount so the static HTML never touches localStorage.
 */
export function useAiPlay(feature: AiFeature): AiClient | null {
  const [client, setClient] = useState<PlayAiClient | null>(null);
  const { id, label, floor } = feature;
  useEffect(() => {
    const next = createPlayAiClient({ id, label, ...(floor && { floor }) });
    setClient(next);
    return () => next.dispose();
  }, [id, label, floor]);
  return client;
}
