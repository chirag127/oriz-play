# Oriz Play

Free browser games, word puzzles, story dice and AI characters for [oriz.in/play/](https://oriz.in/play/).

## Included games and tools

- **Word & Quiz**: Daily Word (5-letter daily + practice + solver hint), Typing Speed Test, Trivia Quiz (6 categories), Riddles (30 curated riddles), 20 Questions (deterministic information-gain tree).
- **Board & Puzzles**: Sudoku (unique-solution generator across Easy, Medium and Hard), 2048, Tic-Tac-Toe (minimax AI + 2-player), Connect Four (alpha-beta AI + 2-player).
- **Story & AI**: Story Dice & Generator (1–9 dice, prompts, Would You Rather, This or That, share links, optional AI opening via `<AiAssist>`), AI Characters (5 starter personas, custom character editor, shareable card links, Markdown chat export, client-side AI chat).

## Privacy and safety

- All game logic, opponents, hints and high scores run locally in the browser (`localStorage` only).
- AI features use `@chirag127/oz-ai` and `@chirag127/ai-settings` (strictly client-side, once-per-device consent), always skip Gemini on Play, and never display ads on AI screens.

## Repository layout

This repository is one app in the [oriz-apps](https://github.com/chirag127/oriz-apps) umbrella,
where it is the submodule `apps/oriz-play`. It builds on its own: the shared Oriz kit packages are
vendored as tarballs in `vendor/`.

## Development

```sh
pnpm install
pnpm check
pnpm build
pnpm check:budget
pnpm test:e2e
```

## License

AGPL-3.0-or-later
