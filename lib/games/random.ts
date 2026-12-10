// Small random helpers. Game logic takes an `Rng` so tests can pass a seeded one.

export type Rng = () => number;

/** Seeded generator (mulberry32). Same seed, same sequence. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Uses crypto.getRandomValues when present, else Math.random. */
export function cryptoRng(): Rng {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (!c?.getRandomValues) return Math.random;
  const buf = new Uint32Array(1);
  return () => {
    c.getRandomValues(buf);
    return (buf[0] ?? 0) / 4294967296;
  };
}

/** A whole number in [0, n). */
export function randInt(n: number, rng: Rng = Math.random): number {
  if (n <= 0) return 0;
  return Math.min(n - 1, Math.floor(rng() * n));
}

export function pick<T>(items: readonly T[], rng: Rng = Math.random): T {
  const item = items[randInt(items.length, rng)];
  if (item === undefined) throw new Error('pick() needs a non-empty list');
  return item;
}

/** A shuffled copy (Fisher-Yates). */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = randInt(i + 1, rng);
    const a = out[i] as T;
    out[i] = out[j] as T;
    out[j] = a;
  }
  return out;
}

/** FNV-1a hash of a string, for stable seeds. */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** The local calendar day as YYYY-MM-DD. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Whole local days since 2026-01-01. Used to pick the daily puzzle. */
export function dayNumber(date: Date): number {
  const start = Date.UTC(2026, 0, 1);
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((today - start) / 86_400_000);
}
