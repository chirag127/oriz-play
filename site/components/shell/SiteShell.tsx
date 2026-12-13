// Server component: builds the sidebar from lib/registry.ts at build time. The header, sidebar, drawer and
// footer come from @chirag127/layout (oriz-kit). Nothing in the shell is sticky.
import type { NavGroup, SiteNav } from '@chirag127/layout';
import type { ReactNode } from 'react';
import { PLAY_GROUPS, PLAY_TOOLS, playToolHref } from '@/lib/registry';
import { PlayShell } from './PlayShell';

const groups: NavGroup[] = PLAY_GROUPS.map((group) => ({
  title: group.title,
  defaultOpen: true,
  items: PLAY_TOOLS.filter((tool) => tool.group === group.id).map((tool) => ({
    title: tool.shortName,
    href: playToolHref(tool.slug),
  })),
}));

const NAV: SiteNav = {
  label: 'Games and story tools',
  items: [{ title: 'All games', href: '/' }],
  groups,
  bottomItems: [{ title: 'Privacy', href: '/privacy/' }],
};

export function SiteShell({ children }: { readonly children: ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <PlayShell
      nav={NAV}
      footer={{
        brandName: 'Oriz Play',
        tagline: 'Free browser games and story tools. Game logic runs on your device; nothing to install.',
        columns: [
          {
            title: 'Play',
            items: [
              { title: 'Daily Word', href: '/daily-word/' },
              { title: 'Sudoku', href: '/sudoku/' },
              { title: 'Story Dice', href: '/story-dice/' },
              { title: 'AI Characters', href: '/characters/' },
            ],
          },
          {
            title: 'More',
            items: [
              { title: 'Privacy', href: '/privacy/' },
              { title: 'Oriz home', href: 'https://oriz.in/' },
              { title: 'Source code (MIT)', href: 'https://github.com/chirag127/oriz-play' },
            ],
          },
        ],
        bottom: `© ${year} Oriz by Chirag Singhal. MIT licensed.`,
      }}
    >
      {children}
    </PlayShell>
  );
}
