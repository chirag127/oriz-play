// Typing speed test: WPM, raw WPM, accuracy and per-character status.
import { pick, type Rng } from './random';

export interface TypingPassage {
  readonly id: string;
  readonly title: string;
  readonly text: string;
}

export const PASSAGES: readonly TypingPassage[] = [
  {
    id: 'monsoon-train',
    title: 'Monsoon train',
    text: 'The express pulled out of the station as the first heavy drops tapped on the glass. Along the platform, vendors folded their blue tarpaulins and stacked brass kettles behind the counter. Inside the coach, a breeze carried the smell of wet earth and roasted peanuts.',
  },
  {
    id: 'lighthouse',
    title: 'Stone lighthouse',
    text: 'Every evening at dusk the keeper climbed seventy narrow steps to trim the wick and wind the brass clockwork. From the gallery the coast looked like a dark ribbon stitched with silver foam. Ships far beyond the shoals answered with a single steady lantern.',
  },
  {
    id: 'banyan-market',
    title: 'Morning market',
    text: 'Before the sun cleared the banyan canopy, baskets of marigold, ginger and green chillies lined the lane. A baker slid trays of warm buns onto a wooden rack while cyclists rang their bells at every corner. By seven the whole street moved at a brisk rhythm.',
  },
  {
    id: 'observatory',
    title: 'Hilltop dome',
    text: 'The astronomer adjusted the counterweight until the brass telescope glided without a sound. High above the valley, winter air stayed dry and clear, turning faint clusters into crisp pinpoints. She logged three careful measurements before brewing another cup of tea.',
  },
  {
    id: 'code-craft',
    title: 'Clean tools',
    text: 'Good tools stay out of the way until you need them. When a keyboard shortcut works the first time, or a page opens without waiting for a distant server, your thoughts keep their momentum. Small details add up into software that feels calm and reliable.',
  },
  {
    id: 'paper-boats',
    title: 'Paper boats',
    text: 'After the afternoon shower, rainwater raced down the stone gutter beside the school gate. Two children folded notebook sheets into pointed hulls and launched them past a fallen mango leaf. The little fleet spun around a pebble and sailed toward the corner drain.',
  },
  {
    id: 'chess-park',
    title: 'Park benches',
    text: 'Beneath the neem trees, four wooden boards stayed busy from late afternoon until the street lamps flickered on. Regulars played fast games with quiet nods, trading pawns and knights while sparrows hopped across the gravel path looking for crumbs.',
  },
  {
    id: 'clockmaker',
    title: 'The clockmaker',
    text: 'On the velvet mat sat twelve tiny springs, three brass gears and a pair of steel tweezers. The clockmaker checked each tooth under a glass loupe before setting the balance wheel back in place. A gentle tap brought the steady tick back to life.',
  },
];

export type CharStatus = 'correct' | 'wrong' | 'pending';

export interface TypingStats {
  readonly wpm: number;
  readonly rawWpm: number;
  readonly accuracy: number;
  readonly correctChars: number;
  readonly wrongChars: number;
  readonly totalTyped: number;
  readonly completed: boolean;
}

export function pickPassage(rng: Rng, excludeId?: string): TypingPassage {
  const pool = excludeId ? PASSAGES.filter((p) => p.id !== excludeId) : PASSAGES;
  return pick(pool.length > 0 ? pool : PASSAGES, rng);
}

/** Per-character comparison of typed text against the target passage. */
export function charStatuses(target: string, typed: string): CharStatus[] {
  const out: CharStatus[] = [];
  for (let i = 0; i < target.length; i += 1) {
    if (i >= typed.length) out.push('pending');
    else out.push(typed[i] === target[i] ? 'correct' : 'wrong');
  }
  return out;
}

/**
 * Standard typing speed calculation (1 word = 5 characters).
 * `elapsedMs` is clamped to at least 1000 ms once typing starts to avoid absurd spikes on the first keypress.
 */
export function computeStats(target: string, typed: string, elapsedMs: number): TypingStats {
  const totalTyped = typed.length;
  let correctChars = 0;
  let wrongChars = 0;
  for (let i = 0; i < totalTyped; i += 1) {
    if (i < target.length && typed[i] === target[i]) correctChars += 1;
    else wrongChars += 1;
  }

  const minutes = Math.max(elapsedMs, 1000) / 60_000;
  const rawWpm = totalTyped === 0 ? 0 : Math.round(totalTyped / 5 / minutes);
  const wpm = totalTyped === 0 ? 0 : Math.max(0, Math.round(correctChars / 5 / minutes));
  const accuracy = totalTyped === 0 ? 100 : Math.round((correctChars / totalTyped) * 100);
  const completed = totalTyped >= target.length && target.length > 0;

  return { wpm, rawWpm, accuracy, correctChars, wrongChars, totalTyped, completed };
}
