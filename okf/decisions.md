---
type: Policy
title: "Decisions"
description: "Key product and engineering decisions for oriz-play from grill rounds 20 and 21."
tags: [decisions, ai, privacy, hosting]
generated: { by: "omp/gemini-4-carbon", at: "2026-12-22T20:00:00Z" }
---

# Decisions

- **No-AI swaps for games**: Opponents (Tic-Tac-Toe minimax, Connect Four alpha-beta), puzzle generators (unique-solution Sudoku), solvers (Daily Word hint, 2048 hint), 20 Questions (information-gain decision tree) and question banks (Trivia, Riddles) are deterministic or static at build time.
- **Kid-safe AI policy**: Only Story Dice (optional story opening) and AI Characters call runtime AI. `lib/ai.ts` strips `gemini` from the client chain on Play, system prompts enforce all-ages output, and `ToolPage.tsx` never renders ads on AI pages.
- **Privacy floors (2026-12-11, kit oz-ai 3.0.0)**: AI Character chat (`play.character-chat`) has the floor `no-log`, because children may type personal details. Story opening (`play.story-opening`) sends only the dice roll, so it stays at `any`. Users can make either one stricter, never looser.
- **Migrated sources**: Story Dice data/codec from `oriz-story-dice`, persona cards/share codec from `oriz-persona`, Markdown chat export from `oriz-chat`.
- **Static-only Worker**: No Worker `main` script so static asset hits remain free and unlimited, with `assets.base_path: "/play"` matching `next.config.mjs`.
