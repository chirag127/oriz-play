// Central registry for all Oriz Play games and story tools.
// Drives the sidebar, home cards, sitemap, llms.txt and per-tool SEO JSON-LD.
import type { FaqItem, HowToStepInput } from '@chirag127/oriz-seo';

export type PlayGroupId = 'word-quiz' | 'board-puzzles' | 'story-ai';

export interface PlayGroup {
  readonly id: PlayGroupId;
  readonly title: string;
  readonly blurb: string;
}

export interface PlayTool {
  readonly slug: string;
  readonly name: string;
  readonly shortName: string;
  readonly group: PlayGroupId;
  readonly tagline: string;
  readonly description: string;
  /** True only for tools that call runtime AI (@chirag127/oriz-ai). Ads are never shown on AI screens. */
  readonly aiRuntime: boolean;
  readonly badge: string;
  readonly steps: readonly HowToStepInput[];
  readonly faqs: readonly FaqItem[];
}

export const PLAY_GROUPS: readonly PlayGroup[] = [
  {
    id: 'word-quiz',
    title: 'Word & Quiz',
    blurb: 'Daily word puzzles, curated trivia, riddles, 20 Questions and typing speed practice.',
  },
  {
    id: 'board-puzzles',
    title: 'Board & Puzzles',
    blurb: 'Logic puzzles and classic strategy opponents powered by local game rules, never an AI server.',
  },
  {
    id: 'story-ai',
    title: 'Story & AI',
    blurb: 'Story dice, writing prompts and custom AI character chats with all-ages safety prompts.',
  },
];

export const PLAY_TOOLS: readonly PlayTool[] = [
  {
    slug: 'daily-word',
    name: 'Daily Word',
    shortName: 'Daily Word',
    group: 'word-quiz',
    tagline: 'Guess the five-letter word in six tries, plus endless practice.',
    description:
      'Play a fresh five-letter daily word puzzle in six guesses with colour-coded letter feedback, an on-screen keyboard, endless practice mode and a classic word-list hint solver.',
    aiRuntime: false,
    badge: 'Daily',
    steps: [
      {
        name: 'Type a five-letter word',
        text: 'Enter any five-letter English word using your keyboard or the on-screen keys and press Enter.',
      },
      {
        name: 'Read the tile colours',
        text: 'Green means right letter and spot, amber means right letter in another spot, and grey means the letter is absent.',
      },
      {
        name: 'Use a hint or switch mode',
        text: 'Tap Hint to get a word-list solver pick, or switch from Daily to Practice for unlimited rounds.',
      },
    ],
    faqs: [
      {
        question: 'Does everyone get the same Daily Word?',
        answer:
          'Yes. The daily word is picked deterministically from your local calendar date, so players on the same day solve the same puzzle.',
      },
      {
        question: 'How does the Hint button work?',
        answer:
          'It filters the built-in answer bank against every clue you already uncovered and picks the word with the highest letter coverage. No external AI service is called.',
      },
      {
        question: 'Is my streak uploaded anywhere?',
        answer: 'No. Your streak and solved games stay in your browser localStorage on your device.',
      },
    ],
  },
  {
    slug: 'sudoku',
    name: 'Sudoku',
    shortName: 'Sudoku',
    group: 'board-puzzles',
    tagline: 'Unique-solution 9x9 Sudoku puzzles across three difficulties.',
    description:
      'Solve freshly generated 9x9 Sudoku puzzles with a guaranteed single solution, live conflict highlights, pencil notes, keyboard navigation and instant local hints.',
    aiRuntime: false,
    badge: 'Logic',
    steps: [
      {
        name: 'Pick a difficulty',
        text: 'Choose Easy (40 clues), Medium (32 clues) or Hard (27 clues) to generate a verified single-solution grid.',
      },
      {
        name: 'Fill empty squares',
        text: 'Select a cell and tap a digit 1 to 9, or turn on Notes mode to mark candidate digits.',
      },
      {
        name: 'Check clashes or ask for a hint',
        text: 'Duplicate digits in a row, column or 3x3 box highlight immediately. Tap Hint to reveal one cell.',
      },
    ],
    faqs: [
      {
        question: 'Does every Sudoku puzzle have only one solution?',
        answer:
          'Yes. The generator removes clues one at a time and checks with a backtracking solver that the puzzle still has exactly one valid solution.',
      },
      {
        question: 'Can I play Sudoku offline?',
        answer:
          'Yes. Puzzle generation, validation and hints all run locally in JavaScript with no server requests.',
      },
    ],
  },
  {
    slug: '2048',
    name: '2048',
    shortName: '2048',
    group: 'board-puzzles',
    tagline: 'Slide and merge matching tiles to reach 2048 and beyond.',
    description:
      'Play classic 2048 in your browser with arrow keys, WASD, on-screen direction buttons, local high-score tracking and a quick move hint.',
    aiRuntime: false,
    badge: 'Puzzle',
    steps: [
      {
        name: 'Slide the board',
        text: 'Press arrow keys, WASD or the direction buttons to slide all tiles together.',
      },
      {
        name: 'Merge equal tiles',
        text: 'Two touching tiles with the same value combine into their sum and add to your score.',
      },
      {
        name: 'Aim for 2048',
        text: 'Keep your highest tile in a corner and leave open spaces so the board never locks up.',
      },
    ],
    faqs: [
      {
        question: 'Can I keep playing after reaching 2048?',
        answer:
          'Yes. Reaching 2048 shows a win banner, and you can continue merging tiles to beat your personal best score.',
      },
      {
        question: 'Where is my best score stored?',
        answer: 'Your best score stays in localStorage in your browser and never leaves your device.',
      },
    ],
  },
  {
    slug: 'tic-tac-toe',
    name: 'Tic-Tac-Toe',
    shortName: 'Tic-Tac-Toe',
    group: 'board-puzzles',
    tagline: 'Play X and O against a local minimax opponent or a friend.',
    description:
      'Play Tic-Tac-Toe against a classic minimax computer opponent (Easy, Medium or unbeatable Hard) or pass-and-play with two people, with move hints built in.',
    aiRuntime: false,
    badge: 'Classic AI',
    steps: [
      {
        name: 'Choose opponent and level',
        text: 'Pick Easy, Medium, unbeatable Hard, or Two Players on the same device.',
      },
      { name: 'Place your mark', text: 'Click any open square on the 3x3 board to place X or O.' },
      {
        name: 'Try Hint to learn',
        text: 'Tap Hint on your turn to see the optimal minimax square highlighted.',
      },
    ],
    faqs: [
      {
        question: 'Can you beat the Hard opponent?',
        answer:
          'No. On Hard, the minimax algorithm searches every remaining game state to the end, so optimal play always forces a draw or a computer win.',
      },
      {
        question: 'Does this game use an LLM?',
        answer:
          'No. The opponent uses deterministic minimax search right in your browser, so replies are instant and safe for children.',
      },
    ],
  },
  {
    slug: 'connect-four',
    name: 'Connect Four',
    shortName: 'Connect Four',
    group: 'board-puzzles',
    tagline: 'Drop four discs in a row against a local alpha-beta search opponent.',
    description:
      'Play Connect Four on a 7x6 grid against a deterministic alpha-beta pruning engine (Easy, Medium or Hard) or two-player pass-and-play in your browser.',
    aiRuntime: false,
    badge: 'Strategy',
    steps: [
      {
        name: 'Select a column',
        text: 'Click any open column (or press keys 1 to 7) to drop your disc to the lowest empty slot.',
      },
      {
        name: 'Build four in a row',
        text: 'Connect four discs horizontally, vertically or diagonally before your opponent does.',
      },
      {
        name: 'Adjust the difficulty',
        text: 'Switch between Easy, Medium, Hard or Two Players at any time.',
      },
    ],
    faqs: [
      {
        question: 'How does the computer pick columns?',
        answer:
          'It evaluates board windows with classic alpha-beta game-tree search up to six plies deep, favouring centre control and blocking three-in-a-row threats.',
      },
      {
        question: 'Does it send any data to a server?',
        answer: 'No. Every search step runs locally inside your browser.',
      },
    ],
  },
  {
    slug: 'typing-test',
    name: 'Typing Speed Test',
    shortName: 'Typing Test',
    group: 'word-quiz',
    tagline: 'Measure live WPM, raw WPM and accuracy on short passages.',
    description:
      'Test and improve your typing speed with live words-per-minute (WPM), accuracy, per-character highlighting and personal-best tracking — completely local in your browser.',
    aiRuntime: false,
    badge: 'Skill',
    steps: [
      {
        name: 'Start typing',
        text: 'Click the typing box and begin typing the passage shown above. The timer starts on your first keystroke.',
      },
      {
        name: 'Watch live metrics',
        text: 'Green characters match the target, red characters mark typos, and WPM updates in real time.',
      },
      {
        name: 'Finish or load a new passage',
        text: 'Complete the passage to record your score, or pick a fresh passage to practice again.',
      },
    ],
    faqs: [
      {
        question: 'How is WPM calculated?',
        answer:
          'One standard word equals five characters. Net WPM counts correctly typed characters divided by five, divided by elapsed minutes.',
      },
      {
        question: 'Is what I type logged or sent anywhere?',
        answer: 'No. All passages are built into the page and your typing never leaves your browser.',
      },
    ],
  },
  {
    slug: 'trivia',
    name: 'Trivia Quiz',
    shortName: 'Trivia',
    group: 'word-quiz',
    tagline: 'Curated multiple-choice rounds across Science, India, World, Tech, Nature and History.',
    description:
      'Play bite-sized multiple-choice trivia quizzes from a curated built-in question bank with instant explanations, category filters and local high scores.',
    aiRuntime: false,
    badge: 'Quiz',
    steps: [
      {
        name: 'Pick a category',
        text: 'Choose All topics or focus on Science, India, World, Tech, Nature or History.',
      },
      {
        name: 'Answer each question',
        text: 'Select one of the four options to see immediately whether you got it right along with a short fact.',
      },
      {
        name: 'Review your score',
        text: 'Finish the round to see your score and start a freshly shuffled set.',
      },
    ],
    faqs: [
      {
        question: 'Are the trivia questions generated by AI at runtime?',
        answer:
          'No. Every question and fact is curated at build time and bundled locally, so rounds start immediately with zero network wait.',
      },
      {
        question: 'Can I play multiple rounds without repeats?',
        answer:
          'Questions are shuffled each round across six categories. Pick a specific category or All for variety.',
      },
    ],
  },
  {
    slug: 'riddles',
    name: 'Riddles',
    shortName: 'Riddles',
    group: 'word-quiz',
    tagline: 'Classic, wordplay, logic and everyday riddles with hints and answer checks.',
    description:
      'Solve 30 curated riddles across classic, wordplay, logic and everyday categories with smart answer matching, gentle hints and reveal-answer controls.',
    aiRuntime: false,
    badge: 'Brainteaser',
    steps: [
      { name: 'Read the riddle', text: 'Filter by category or play all riddles in a shuffled deck.' },
      {
        name: 'Type your guess',
        text: 'Enter your answer and submit — extra articles like "a" or "the" are ignored automatically.',
      },
      {
        name: 'Use a hint if stuck',
        text: 'Tap Show hint for a nudge, or Reveal answer before moving to the next riddle.',
      },
    ],
    faqs: [
      {
        question: 'How strict is the riddle answer checker?',
        answer:
          'It ignores case, punctuation and leading words like "a", "an" or "the", and accepts common alternate answers for each riddle.',
      },
      {
        question: 'Does the riddle deck work offline?',
        answer: 'Yes. The entire riddle bank ships inside the static page with no server calls.',
      },
    ],
  },
  {
    slug: 'twenty-questions',
    name: '20 Questions',
    shortName: '20 Questions',
    group: 'word-quiz',
    tagline: 'Think of an item from the list and let the decision tree guess it.',
    description:
      'Play 20 Questions against a fast information-gain decision tree over 45 everyday animals, foods, objects and places — deterministic, offline and kid-safe.',
    aiRuntime: false,
    badge: 'Decision Tree',
    steps: [
      {
        name: 'Pick a secret subject',
        text: 'Choose any animal, food, object or place from the reference list (or keep one in mind).',
      },
      {
        name: 'Answer Yes, No or Not sure',
        text: 'Each answer narrows the remaining possibilities using the highest-split question next.',
      },
      {
        name: 'See the guess',
        text: 'When one match remains (or after 20 questions), the tree makes its final guess.',
      },
    ],
    faqs: [
      {
        question: 'Does 20 Questions use a cloud AI?',
        answer:
          'No. It uses a deterministic decision tree that chooses whichever unasked question splits the remaining candidates closest to 50/50.',
      },
      {
        question: 'What if I am not sure about a question?',
        answer:
          'Tap Not sure. The tree skips narrowing on that trait and picks the next most informative question.',
      },
    ],
  },
  {
    slug: 'story-dice',
    name: 'Story Dice & Generator',
    shortName: 'Story Dice',
    group: 'story-ai',
    tagline: 'Roll up to 9 illustrated story dice, prompts, dilemmas and optional AI story openings.',
    description:
      'Roll 1 to 9 story dice, remix writing prompts, Would-You-Rather dilemmas and This-or-That pairs, share rolls by link, and optionally draft a short all-ages story opening with AI assist.',
    aiRuntime: true,
    badge: 'Creative AI',
    steps: [
      {
        name: 'Pick a mode and roll',
        text: 'Switch between Story Dice (1–9 dice), Prompt, Would You Rather or This or That and tap Roll.',
      },
      {
        name: 'Copy or share your roll',
        text: 'Copy the prompt text or generate a compact share link that encodes the exact dice faces.',
      },
      {
        name: 'Draft an opening (optional)',
        text: 'Write in the story pad yourself or tap AI assist to draft a family-safe opening from your roll.',
      },
    ],
    faqs: [
      {
        question: 'Can I use Story Dice without any AI?',
        answer:
          'Yes. Rolling dice, prompts, dilemmas, copying and share links all run 100% locally in your browser. AI assist runs only when you click it and accept consent.',
      },
      {
        question: 'Which AI providers are used on Play?',
        answer:
          'Oriz Play uses your client-side chain from Settings (Pollinations, on-device AI or your own keys), and always skips Gemini on Play pages. No ads appear on AI screens.',
      },
    ],
  },
  {
    slug: 'characters',
    name: 'AI Characters',
    shortName: 'AI Characters',
    group: 'story-ai',
    tagline: 'Create, share and chat with fictional characters right in your browser.',
    description:
      'Chat with starter fictional characters or build your own persona with custom traits, voice and scene, share character cards by link, export transcripts to Markdown and keep history on your device.',
    aiRuntime: true,
    badge: 'AI Chat',
    steps: [
      {
        name: 'Choose or create a character',
        text: 'Pick one of the five starter characters or click New character to design a custom persona.',
      },
      {
        name: 'Start chatting',
        text: 'Type a message and press Send. On first use, confirm the once-per-device AI consent dialog.',
      },
      {
        name: 'Share or export',
        text: 'Copy a shareable character card link or download your chat transcript as Markdown.',
      },
    ],
    faqs: [
      {
        question: 'Where are my custom characters and chat logs stored?',
        answer:
          'Custom characters and transcripts are kept locally in your browser. Only the messages you send during a chat go to the AI provider active in your Settings.',
      },
      {
        question: 'Are ads shown on the AI Characters page?',
        answer:
          'No. Oriz Play never displays ads on AI screens, and Gemini is automatically skipped on Play.',
      },
    ],
  },
];

/** Path for next/link (Next adds the /play basePath). */
export function playToolHref(slug: string): string {
  return `/${slug}/`;
}

/** Full path with the /play basePath, for plain <a> links such as the oriz-shell header, sidebar and cards. */
export const PLAY_BASE = '/play';

export function playToolUrl(slug: string): string {
  return `${PLAY_BASE}/${slug}/`;
}

export function getPlayTool(slug: string): PlayTool {
  const found = PLAY_TOOLS.find((tool) => tool.slug === slug);
  if (!found) throw new Error(`Unknown play tool: ${slug}`);
  return found;
}
