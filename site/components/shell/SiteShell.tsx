// Server component: builds the header, sidebar and footer props from lib/registry.ts at build time. The parts come
// from @chirag127/oriz-react, the same shell as every Oriz site. Nothing in the shell is sticky.
// The kit renders plain <a> links, so every href here carries the /play basePath.
import type { OrizFooterProps, NavItem, PaletteItem, SidebarProps } from '@chirag127/oriz-react';
import type { ReactNode } from 'react';
import { PLAY_BASE, PLAY_GROUPS, PLAY_TOOLS, playToolUrl } from '@/lib/registry';
import { PlayShell } from './PlayShell';

const HOME = `${PLAY_BASE}/`;
const PRIVACY = `${PLAY_BASE}/privacy/`;

const FEATURED: readonly NavItem[] = ['daily-word', 'sudoku', 'story-dice', 'characters'].map((slug) => {
  const tool = PLAY_TOOLS.find((t) => t.slug === slug);
  if (!tool) throw new Error(`Unknown play tool: ${slug}`);
  return { label: tool.shortName, href: playToolUrl(tool.slug) };
});

const SIDEBAR: SidebarProps = {
  label: 'Games',
  items: [{ label: 'All games', href: HOME }],
  groups: [
    ...PLAY_GROUPS.map((group) => ({
      label: group.title,
      items: PLAY_TOOLS.filter((tool) => tool.group === group.id).map((tool) => ({
        label: tool.shortName,
        href: playToolUrl(tool.slug),
      })),
    })),
    { label: 'About', items: [{ label: 'Privacy', href: PRIVACY }] },
  ],
};

const SEARCH_ITEMS: readonly PaletteItem[] = [
  {
    label: 'AI settings',
    href: '/settings/ai/',
    group: 'Oriz',
    hint: 'Pick the AI service for Story Dice and AI Characters',
  },
  { label: 'All Oriz tools', href: '/tools/', group: 'Oriz' },
  { label: 'Guides', href: '/blog/', group: 'Oriz' },
];

const FOOTER: OrizFooterProps = {
  copyright: `© ${new Date().getFullYear()} Oriz by Chirag Singhal. Open source under `,
  license: 'MIT',
  legal: [
    { label: 'Privacy policy', href: '/legal/privacy/' },
    { label: 'Terms of use', href: '/legal/terms/' },
    { label: 'Cookies', href: '/legal/cookies/' },
  ],
  name: 'Oriz Play',
  blurb: 'Free browser games and story tools. Game logic runs on your device; nothing to install.',
  sectionTitle: 'Play',
  links: FEATURED,
  more: [
    { label: 'Privacy', href: PRIVACY },
    { label: 'Settings', href: '/settings/' },
    { label: 'Source code', href: 'https://github.com/chirag127/oriz-play' },
  ],
  sourceHref: 'https://github.com/chirag127/oriz-play',
};

export function SiteShell({ children }: { readonly children: ReactNode }) {
  return (
    <PlayShell
      header={{
        name: 'Oriz Play',
        homeHref: HOME,
        nav: [{ label: 'All games', href: HOME }, ...FEATURED],
        searchItems: SEARCH_ITEMS,
      }}
      sidebar={SIDEBAR}
      footer={FOOTER}
    >
      {children}
    </PlayShell>
  );
}
