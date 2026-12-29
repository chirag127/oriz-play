'use client';

import type { ReactNode } from 'react';
import { cn } from '@chirag127/oriz-ui/lib/utils';

export interface SegmentOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

/** A row of toggle buttons (aria-pressed), used for modes and difficulty. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  readonly label: string;
  readonly value: T;
  readonly options: readonly SegmentOption<T>[];
  readonly onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-1.5">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'h-8 rounded-md border px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
            option.value === value && 'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
          )}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}

export function Stat({ label, value }: { readonly label: string; readonly value: ReactNode }) {
  return (
    <div className="min-w-0 break-words rounded-lg border bg-card px-3 py-2 text-center">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-lg font-semibold tabular-nums">{value}</div>
    </div>
  );
}

/** Polite live region for game status messages. */
export function Status({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <p role="status" aria-live="polite" className={cn('min-h-6 text-sm font-medium', className)}>
      {children}
    </p>
  );
}

export function GamePanel({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <section className={cn('min-w-0 rounded-xl border bg-card p-4 shadow-xs sm:p-6', className)}>
      {children}
    </section>
  );
}
