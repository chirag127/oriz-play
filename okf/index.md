---
okf_version: "0.3"
title: Oriz Play knowledge
description: Architecture, commands and decisions for the oriz-play site at oriz.in/play/.
license: "AGPL-3.0-or-later"
---

# Oriz Play knowledge

This checkout is `subs/oriz-play` in [oriz-site](../../../okf/index.md). Its child [oriz-play-games](../subs/oriz-play-games/okf/index.md) owns its own code and bundle. Commit and push there before updating pointers here and in oriz-site.

This retained site's `site/package.json` still uses Next.js: `pnpm build` runs `next build --webpack` and `scripts/postbuild.ts`. Run `pnpm install`, `pnpm typecheck`, `pnpm test`, and `pnpm preview` in `site/`; do not mistake this legacy implementation for the umbrella's current Astro direction.

- [Architecture](architecture.md): location in the umbrella, static export, `basePath`, vendored kit packages, game modules and AI policy.
- [Commands](commands.md): install, check, build, budget, e2e and deploy commands.
- [Decisions](decisions.md): deterministic game logic, kid-safe AI policy and static Worker hosting.
