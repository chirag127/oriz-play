---
type: Architecture
description: How oriz-play is structured, built as a Next.js 16 static export under /play, and deployed as a static-only Cloudflare Worker.
tags: [architecture, nextjs, cloudflare, games, ai]
generated:
  by: claude
  at: 2026-12-11
---

# Architecture

## Location and umbrella

- Since 2026-12-11 the repo lives at `C:/ws/repos/own/public/oriz-apps/apps/oriz-play`, as the submodule
  `apps/oriz-play` of the `oriz-apps` umbrella. Before that it was `C:/ws/repos/own/public/oriz-play`.
- No script, config or CI step reads a sibling repo, so the move changed no code.
- Kit packages are vendored in `vendor/*.tgz`. New tarballs come from `../../oriz-misc/subs/oriz-kit/.tarballs/`.

## Routing and assets

- `next.config.mjs` sets `output: 'export'`, `basePath: '/play'` and `trailingSlash: true`.
- `wrangler.jsonc` deploys `out/` as static assets only (no `main` script, `assets.base_path: "/play"`, `not_found_handling: "404-page"`, `html_handling: "auto-trailing-slash"`).
- `scripts/postbuild.ts` flattens Next.js 16 nested `__next.*` RSC segment folders, verifies the 19,000-file cap and confirms no unprefixed `/_next/` URLs remain.

## Registry-driven pages

- `lib/registry.ts` is the single source of truth for all 11 tools across 3 sidebar groups (`word-quiz`, `board-puzzles`, `story-ai`).
- `components/shell/SiteShell.tsx`, `app/page.tsx`, `app/sitemap.ts`, `app/llms.txt/route.ts` and `components/shell/ToolPage.tsx` all read from `lib/registry.ts`.
- Each tool page renders `BreadcrumbList`, `WebApplication`, `HowTo` and `FAQPage` JSON-LD via `@chirag127/seo`.

## Game cores and AI boundary

- Pure TypeScript logic lives under `lib/games/` and is unit-tested with Vitest.
- Local scores and custom characters persist via Zustand (`lib/store.ts`) with `skipHydration: true` and post-mount `rehydrate()` in `PlayShell.tsx`.
- Only `story-dice` and `characters` call runtime AI through `lib/ai.ts`, which wraps `@chirag127/ai-settings` 0.2.1 and `@chirag127/oz-ai` 3.0.0 and strips `gemini` unconditionally.
- The kit's default chain runs in order: g4f tiers, Pollinations, GrexLabs, Chrome AI, WebLLM, then the user's own keys. `lib/ai.ts` declares one `AiFeature` per AI screen (`PLAY_AI_FEATURES`). `createPlayAiClient(feature)` sets each request's privacy to `privacyFor(settings, id, floor)`.
- `play.story-opening` has no floor (`any`), because the prompt is only the dice roll. `play.character-chat` has the floor `no-log`, because players type free text. This floor skips g4f, GrexLabs and AI Horde, so Pollinations answers first.
- The shared settings page (`https://oriz.in/settings/`, the header gear) should list `PLAY_AI_FEATURES`. Play itself renders no settings panel.
- The shell is `@chirag127/layout` 0.2.1. It has a collapsible sidebar: a 56 px rail that opens a 256 px overlay on hover or focus.
- `ToolPage.tsx` omits `<AdSlot>` whenever `tool.aiRuntime` is `true`, and `RootLayout` sets `autoAds={false}` on `AdsProvider`.
