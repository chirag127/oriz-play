// SEO configuration and helpers backed by @chirag127/oriz-seo.
import {
  type BreadcrumbItem,
  breadcrumbListJsonLd,
  buildMetadata,
  type FaqItem,
  faqPageJsonLd,
  type HowToStepInput,
  howToJsonLd,
  type JsonLdObject,
  type PageInput,
  type SiteConfig,
  webApplicationJsonLd,
  webSiteJsonLd,
} from '@chirag127/oriz-seo';
import type { Metadata } from 'next';

export const PLAY_SITE: SiteConfig = {
  name: 'Oriz Play',
  url: 'https://oriz.in/play/',
  tagline: 'Free browser games, word puzzles, story dice, and creative AI characters.',
  description:
    'Play daily word puzzles, Sudoku, 2048, Tic-Tac-Toe, Connect Four, trivia, riddles, 20 Questions, typing speed tests, story dice and AI character chat — free in your browser.',
  locale: 'en_IN',
  defaultOgImage: 'icons/icon-512.png',
  icons: {
    icon: [{ url: '/play/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/play/icons/icon-192.png' }],
  },
  // The manifest is set once in app/layout.tsx as a same-origin path, so page metadata never points at another host.
  manifest: false,
};

export function playMetadata(page?: PageInput): Metadata {
  return buildMetadata({ site: PLAY_SITE, page });
}

export function playUrl(slug = ''): string {
  const clean = slug.replace(/^\/+|\/+$/g, '');
  return clean ? `https://oriz.in/play/${clean}/` : 'https://oriz.in/play/';
}

export function buildHomeJsonLd(): readonly JsonLdObject[] {
  return [
    webSiteJsonLd({
      name: PLAY_SITE.name,
      url: PLAY_SITE.url,
      description: PLAY_SITE.description,
      inLanguage: 'en-IN',
    }),
    breadcrumbListJsonLd([
      { name: 'Oriz', url: 'https://oriz.in/' },
      { name: 'Play', url: 'https://oriz.in/play/' },
    ]),
  ];
}

export function buildGameJsonLd(params: {
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly steps: readonly HowToStepInput[];
  readonly faqs: readonly FaqItem[];
}): readonly JsonLdObject[] {
  const url = playUrl(params.slug);
  const crumbs: BreadcrumbItem[] = [
    { name: 'Oriz', url: 'https://oriz.in/' },
    { name: 'Play', url: 'https://oriz.in/play/' },
    { name: params.name, url },
  ];
  return [
    breadcrumbListJsonLd(crumbs),
    webApplicationJsonLd({
      name: `${params.name} — Oriz Play`,
      description: params.description,
      url,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any (Web Browser)',
      browserRequirements: 'Requires JavaScript',
    }),
    howToJsonLd({
      name: `How to play ${params.name}`,
      description: params.description,
      url,
      tools: [`${params.name} on Oriz Play`],
      steps: params.steps,
    }),
    faqPageJsonLd(params.faqs),
  ];
}
