import { OrizCardGrid } from '@chirag127/oriz-shell/react';
import { JsonLd } from '@chirag127/seo';
import { PLAY_GROUPS, PLAY_TOOLS, playToolUrl } from '@/lib/registry';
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
          <OrizCardGrid
            items={PLAY_TOOLS.filter((tool) => tool.group === group.id).map((tool) => ({
              title: tool.name,
              href: playToolUrl(tool.slug),
              description: tool.tagline,
              badge: tool.badge,
              arrow: true,
            }))}
          />
        </section>
      ))}
    </>
  );
}
