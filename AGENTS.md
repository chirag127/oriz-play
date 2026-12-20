# Oriz Play: agent instructions

Free browser games, word puzzles, story dice and AI characters served at `oriz.in/play/`.

Read `okf/index.md` first. It links the architecture, commands and decisions.

## Location

- Repository `chirag127/oriz-play`, checked out at `C:/ws/repos/own/public/oriz-apps/apps/oriz-play`.
- It is a Git submodule of the `oriz-apps` umbrella (`chirag127/oriz-apps`, folder `apps/oriz-play`).
  Commit and push here first, then bump the pointer in `oriz-apps`.
- The app is self-contained: kit packages are vendored in `vendor/*.tgz`, and no script or config
  reads a sibling repo. To refresh a kit package, copy the new tarball from
  `../../oriz-misc/subs/oriz-kit/.tarballs/` (that is `C:/ws/repos/own/public/oriz-site/subs/oriz-misc/subs/oriz-kit/.tarballs`) into `vendor/`.

## Stack

- Next.js 16.5.1 App Router with `output: 'export'`, `basePath: '/play'`, `trailingSlash: true`.
- Webpack build (`next build --webpack`), React 19, Tailwind 4, shadcn/ui on Base UI (`@base-ui/react`), Lucide icons.
- Shared shell, SEO, ads and client-side AI packages vendored from `oriz-kit` under `vendor/*.tgz` (`@chirag127/oriz-shell`, `@chirag127/seo`, `@chirag127/ads`, `@chirag127/oz-ai`, `@chirag127/ai-settings`).
- TypeScript strict, Biome, Vitest, Playwright + `@axe-core/playwright`.
- Static-only Cloudflare Worker (`wrangler.jsonc`, `assets.base_path: "/play"`, no `main` script, `not_found_handling: "404-page"`).

## Commands

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Type-check | `pnpm typecheck` | exit 0, no output |
| Lint and format | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Unit tests | `pnpm test` | `Test Files  N passed (N)` |
| Build | `pnpm build` | `postbuild: N output files (limit 19000), all assets under /play/_next/.` |
| JS budget | `pnpm check:budget` | `Budget OK (limit 220 KB gzip per page, N pages)` |
| End-to-end tests | `pnpm test:e2e` | `N passed` |
| Local preview | `pnpm preview` | serves `out/` at `http://127.0.0.1:4323/play/` |

## Rules

- Keep every page at or under 220 KB gzipped first-load JS and total output files at or under 19,000.
- Game logic, computer opponents and hints stay deterministic in `lib/games/` — no LLM calls for games.
- Only `story-dice` (Story opening helper) and `characters` (AI Character chat) call runtime AI, through `@chirag127/oz-ai` and `@chirag127/ai-settings`.
- Play always skips `gemini` (`lib/ai.ts`) and never renders ads on AI screens (`aiRuntime: true` tools).
- All tool metadata, sidebar groups, sitemap and `llms.txt` read from `lib/registry.ts`.
- Never create `CLAUDE.md` or `log.md`. Update `okf/` notes in place.
