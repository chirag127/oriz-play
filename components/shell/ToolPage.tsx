// Server component around every game: breadcrumbs, heading, the game, how-to steps, visible FAQ (matching the
// FAQPage JSON-LD), related games and an ad slot. AI screens never get an ad slot.
import { AdSlot } from '@chirag127/ads';
import { JsonLd } from '@chirag127/seo';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { getPlayTool, PLAY_TOOLS, playToolHref } from '@/lib/registry';
import { buildGameJsonLd } from '@/lib/seo';
import { Breadcrumbs } from './Breadcrumbs';

export function ToolPage({ slug, children }: { readonly slug: string; readonly children: ReactNode }) {
  const tool = getPlayTool(slug);
  const related = PLAY_TOOLS.filter((t) => t.group === tool.group && t.slug !== tool.slug).slice(0, 4);
  return (
    <>
      <JsonLd
        data={buildGameJsonLd({
          slug: tool.slug,
          name: tool.name,
          description: tool.description,
          steps: tool.steps,
          faqs: tool.faqs,
        })}
      />
      <Breadcrumbs
        items={[
          { label: 'Play', href: '/' },
          { label: tool.name, href: playToolHref(tool.slug) },
        ]}
      />
      <header className="mb-6 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-bold tracking-tight">{tool.name}</h1>
          <Badge>{tool.badge}</Badge>
        </div>
        <p className="text-muted-foreground">{tool.tagline}</p>
        <p className="text-sm text-muted-foreground">
          {tool.aiRuntime
            ? 'The game parts run on your device. AI features send only what you type, and only after you allow it.'
            : 'Runs fully in your browser. No sign-in, nothing uploaded.'}
        </p>
      </header>

      {children}

      <section className="mt-10 space-y-3" aria-labelledby="how-to">
        <h2 id="how-to" className="text-xl font-semibold">
          How to play
        </h2>
        <ol className="list-decimal space-y-2 pl-5">
          {tool.steps.map((step) => (
            <li key={step.text}>
              {step.name ? <strong>{step.name}: </strong> : null}
              {step.text}
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8 space-y-3" aria-labelledby="faq">
        <h2 id="faq" className="text-xl font-semibold">
          Questions
        </h2>
        {tool.faqs.map((faq) => (
          <details key={faq.question} className="rounded-lg border p-3">
            <summary className="cursor-pointer font-medium">{faq.question}</summary>
            <p className="mt-2 text-muted-foreground">{faq.answer}</p>
          </details>
        ))}
      </section>

      {related.length > 0 && (
        <nav className="mt-8" aria-label="More games">
          <h2 className="mb-3 text-xl font-semibold">More to play</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {related.map((t) => (
              <li key={t.slug}>
                <Link
                  href={playToolHref(t.slug)}
                  className="block rounded-lg border p-3 transition-colors hover:bg-muted"
                >
                  <span className="font-medium">{t.name}</span>
                  <span className="block text-sm text-muted-foreground">{t.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {!tool.aiRuntime && <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? ''} />}
    </>
  );
}

export function ToolFallback({ label }: { readonly label: string }) {
  return <p className="text-muted-foreground">Loading {label}…</p>;
}
