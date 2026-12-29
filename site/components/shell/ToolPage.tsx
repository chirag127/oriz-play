// Server component around every game: breadcrumbs, heading, the game, how-to steps, visible FAQ (matching the
// FAQPage JSON-LD), related games and an ad slot. AI screens never get an ad slot.
import { AdSlot } from '@chirag127/oriz-ads';
import { OrizCardGrid } from '@chirag127/oriz-react';
import { JsonLd } from '@chirag127/oriz-seo';
import type { ReactNode } from 'react';
import { Badge } from '@chirag127/oriz-ui';
import { getPlayTool, PLAY_TOOLS, playToolHref, playToolUrl } from '@/lib/registry';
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
      <header className="mb-6 min-w-0 space-y-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h1 className="min-w-0 break-words text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            {tool.name}
          </h1>
          <Badge>{tool.badge}</Badge>
        </div>
        <p className="oriz-reading max-w-3xl text-muted-foreground">{tool.tagline}</p>
        <p className="text-sm text-muted-foreground">
          {tool.aiRuntime
            ? 'The game parts run on your device. AI features send only what you type, and only after you allow it.'
            : 'Runs fully in your browser. No sign-in, nothing uploaded.'}
        </p>
      </header>

      {children}

      <section className="oriz-reading mt-10 max-w-3xl space-y-3" aria-labelledby="how-to">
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

      <section className="oriz-reading mt-8 max-w-3xl space-y-3" aria-labelledby="faq">
        <h2 id="faq" className="text-xl font-semibold">
          Questions
        </h2>
        {tool.faqs.map((faq) => (
          <details key={faq.question} className="rounded-lg border p-3">
            <summary className="cursor-pointer rounded-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
              {faq.question}
            </summary>
            <p className="mt-2 text-muted-foreground">{faq.answer}</p>
          </details>
        ))}
      </section>

      {related.length > 0 && (
        <section className="mt-8" aria-labelledby="more-to-play">
          <h2 id="more-to-play" className="mb-3 text-xl font-semibold">
            More to play
          </h2>
          <OrizCardGrid
            cols={2}
            label="More games"
            items={related.map((t) => ({
              title: t.name,
              href: playToolUrl(t.slug),
              description: t.tagline,
              badge: t.badge,
              arrow: true,
            }))}
          />
        </section>
      )}

      {!tool.aiRuntime && <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? ''} />}
    </>
  );
}

export function ToolFallback({ label }: { readonly label: string }) {
  return <p className="text-muted-foreground">Loading {label}…</p>;
}
