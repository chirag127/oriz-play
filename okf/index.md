---
okf_version: "0.3"
title: Oriz Play knowledge
description: Architecture, commands and decisions for the oriz-play site at oriz.in/play/.
license: "MIT"
---

# Oriz Play knowledge

This checkout is `subs/oriz-play` in [oriz-site](../../../okf/index.md). Its child [oriz-play-games](../subs/oriz-play-games/okf/index.md) owns its own code and bundle. Commit and push there before updating pointers here and in oriz-site.

This retained site's `site/package.json` still uses Next.js: `pnpm build` runs `next build --webpack` and `scripts/postbuild.ts`. Run `pnpm install`, `pnpm typecheck`, `pnpm test`, and `pnpm preview` in `site/`; do not mistake this legacy implementation for the umbrella's current Astro direction.

* [Architecture](architecture.md) - How oriz-play is structured, built as a Next.js 16 static export under /play, and deployed as a static-only Cloudflare Worker.
* [Commands](commands.md) - Commands for checking, building, testing and deploying oriz-play.
* [Decisions](decisions.md) - Key product and engineering decisions for oriz-play from grill rounds 20 and 21.
