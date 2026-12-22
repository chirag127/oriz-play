---
type: Runbook
title: "Commands"
description: "Commands for checking, building, testing and deploying oriz-play."
tags: [commands, ci, testing, deploy]
generated: { by: "omp/gemini-4-carbon", at: "2026-12-22T20:00:00Z" }
---

# Commands

| Job | Command | Expected result |
| --- | --- | --- |
| Type-check | `pnpm typecheck` | exit 0 |
| Lint / format check | `pnpm lint` | `Checked N files ... No fixes applied.` |
| Auto-format | `pnpm format` | formats files in place |
| Unit tests | `pnpm test` | all Vitest suites pass |
| Build | `pnpm build` | static export in `out/`, flattened RSC segments, file count <= 19,000 |
| JS budget | `pnpm check:budget` | every HTML page <= 220 KB gzip first-load JS |
| E2E + axe | `pnpm test:e2e` | all Playwright smoke, axe and interactive tests pass |
| Local preview | `pnpm preview` | serves `out/` at `http://127.0.0.1:4323/play/` |
| Deploy preview | `pnpm deploy` | deploys static assets to `oriz-play.*.workers.dev` |
