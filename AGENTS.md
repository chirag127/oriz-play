# Oriz Play: agent instructions

## Commands

Run in `site`; commands come from `site/package.json`.

- Install: `pnpm install`.
- dev: `pnpm run dev`.
- build: `pnpm run build`.
- typecheck: `pnpm run typecheck`.
- check: `pnpm run check`.
- lint: `pnpm run lint`.
- test: `pnpm run test`.
- check:budget: `pnpm run check:budget`.
- preview: `pnpm run preview`.

## Ownership

- This scope is `subs/oriz-play` inside the ORIZ family.
- Repository knowledge: [okf/index.md](./okf/index.md).
- Family instructions: [oriz-site AGENTS.md](../../AGENTS.md).
- Workspace standards: [C:/ws/AGENTS.md](../../../../../../AGENTS.md).
- Put implementation details and review lessons in the owning repository bundle. Work in the child first, then update parent Git pointers bottom-up.
- This checkout still uses Next.js according to its manifest. That is a retained implementation, not the family's current Astro direction.

## Rules

- Keep every page at or under 220 KB gzipped first-load JS and total output files at or under 19,000.
- Game logic, computer opponents and hints stay deterministic in `lib/games/` — no LLM calls for games.
- Only `story-dice` (Story opening helper) and `characters` (AI Character chat) call runtime AI, through `@chirag127/oz-ai` and `@chirag127/ai-settings`.
- Play always skips `gemini` (`lib/ai.ts`) and never renders ads on AI screens (`aiRuntime: true` tools).
- All tool metadata, sidebar groups, sitemap and `llms.txt` read from `lib/registry.ts`.
- Never create `CLAUDE.md` or `log.md`. Update `okf/` notes in place.
- Keep credentials out of tracked files. Preserve existing child work. Do not create CLAUDE.md or log.md.
