---
type: Architecture
description: How oriz-play is structured, built as a Next.js 16 static export under /play, and deployed as a static-only Cloudflare Worker.
tags: [architecture, nextjs, cloudflare, games, ai]
generated:
  by: claude
  at: 2026-12-11
---

# Architecture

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
- Only `story-dice` and `characters` call runtime AI through `lib/ai.ts`, which wraps `@chirag127/ai-settings` and `@chirag127/oz-ai` and strips `gemini` unconditionally.
- `ToolPage.tsx` omits `<AdSlot>` whenever `tool.aiRuntime` is `true`, and `RootLayout` sets `autoAds={false}` on `AdsProvider`.
