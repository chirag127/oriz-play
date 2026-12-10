'use client';

import type { AiClient } from '@chirag127/oz-ai';
import { useEffect, useState } from 'react';
import { createPlayAiClient } from '@/lib/ai';

/** The Play AI client (Gemini skipped). Created after mount so the static HTML never touches localStorage. */
export function useAiPlay(): AiClient | null {
  const [client, setClient] = useState<(AiClient & { dispose(): void }) | null>(null);
  useEffect(() => {
    const next = createPlayAiClient();
    setClient(next);
    return () => next.dispose();
  }, []);
  return client;
}
