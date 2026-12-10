import { JsonLd } from '@chirag127/seo';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { PLAY_GROUPS, PLAY_TOOLS, playToolHref } from '@/lib/registry';
import { buildHomeJsonLd, playMetadata } from '@/lib/seo';

export const metadata = playMetadata({
  title: 'Oriz Play',
  description:
    'Free browser games: daily word puzzle, Sudoku, 2048, Tic-Tac-Toe, Connect Four, trivia, riddles, 20 Questions, typing test, story dice and AI characters.',
  path: '',
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildHomeJsonLd()} />
      <header className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Oriz Play</h1>
        <p className="text-muted-foreground">
          Free games and story tools that run in your browser. No sign-in. The computer opponents and hints
          use classic game rules on your device.
        </p>
      </header>
      {PLAY_GROUPS.map((group) => (
        <section key={group.id} className="mb-10" aria-labelledby={`group-${group.id}`}>
          <h2 id={`group-${group.id}`} className="text-xl font-semibold">
            {group.title}
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">{group.blurb}</p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PLAY_TOOLS.filter((tool) => tool.group === group.id).map((tool) => (
              <li key={tool.slug}>
                <Link
                  href={playToolHref(tool.slug)}
                  className="flex h-full flex-col gap-2 rounded-xl border bg-card p-4 shadow-xs transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-muted"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{tool.name}</span>
                    <Badge>{tool.badge}</Badge>
                  </span>
                  <span className="text-sm text-muted-foreground">{tool.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
