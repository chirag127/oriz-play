import { createLlmsTxtHandler } from '@chirag127/oriz-seo';
import { PLAY_GROUPS, PLAY_TOOLS } from '@/lib/registry';

export const dynamic = 'force-static';

export const GET = createLlmsTxtHandler({
  name: 'Oriz Play',
  tagline: 'Free browser games, word puzzles, story dice and AI characters.',
  siteUrl: 'https://oriz.in/play/',
  intro: [
    'Game logic, computer opponents and hints run in the browser. Only Story Dice and AI Characters use AI.',
  ],
  sections: PLAY_GROUPS.map((group) => ({
    heading: group.title,
    entries: PLAY_TOOLS.filter((tool) => tool.group === group.id).map((tool) => ({
      label: tool.name,
      href: `${tool.slug}/`,
      summary: tool.tagline,
    })),
  })),
});
