import { OrizCardGrid } from '@chirag127/oriz-shell/react';
import type { Metadata } from 'next';
import { PLAY_BASE, playToolUrl } from '@/lib/registry';

export const metadata: Metadata = {
  title: 'Page not found | Oriz Play',
  description: 'This page does not exist. Pick one of the free games instead.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2 mb-6 text-muted-foreground">This page does not exist. Try one of these instead:</p>
      <OrizCardGrid
        items={[
          {
            title: 'All games',
            href: `${PLAY_BASE}/`,
            description: 'Every free game and story tool on Oriz Play.',
            arrow: true,
          },
          {
            title: 'Daily Word',
            href: playToolUrl('daily-word'),
            description: 'Guess the five-letter word in six tries.',
            arrow: true,
          },
          {
            title: 'Sudoku',
            href: playToolUrl('sudoku'),
            description: 'Unique-solution 9x9 puzzles in three levels.',
            arrow: true,
          },
        ]}
      />
    </>
  );
}
