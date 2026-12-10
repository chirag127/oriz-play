// Static curated riddle bank (build-time, no runtime AI) with normalized answer checking.
import { type Rng, shuffle } from './random';

export type RiddleCategory = 'classic' | 'wordplay' | 'logic' | 'everyday';

export interface Riddle {
  readonly id: string;
  readonly category: RiddleCategory;
  readonly question: string;
  readonly answer: string;
  readonly accepted: readonly string[];
  readonly hint: string;
}

export const RIDDLES: readonly Riddle[] = [
  {
    id: 'r-map',
    category: 'classic',
    question:
      'I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?',
    answer: 'A map',
    accepted: ['map', 'a map', 'atlas'],
    hint: 'Travelers fold me or open me on a phone.',
  },
  {
    id: 'r-echo',
    category: 'classic',
    question:
      'I speak without a mouth and hear without ears. I have no body, yet I come alive with wind. What am I?',
    answer: 'An echo',
    accepted: ['echo', 'an echo'],
    hint: 'Shout across a canyon and I answer back.',
  },
  {
    id: 'r-towel',
    category: 'everyday',
    question: 'What gets wetter the more it dries?',
    answer: 'A towel',
    accepted: ['towel', 'a towel'],
    hint: 'You reach for it right after a shower.',
  },
  {
    id: 'r-clock',
    category: 'everyday',
    question: 'What has hands and a face, yet cannot hold anything or smile?',
    answer: 'A clock',
    accepted: ['clock', 'a clock', 'watch', 'a watch'],
    hint: 'It hangs on a wall or sits on a wrist.',
  },
  {
    id: 'r-footsteps',
    category: 'classic',
    question: 'The more of them you take, the more you leave behind. What are they?',
    answer: 'Footsteps',
    accepted: ['footsteps', 'footstep', 'steps', 'footprints'],
    hint: 'Look behind you on wet sand.',
  },
  {
    id: 'r-piano',
    category: 'wordplay',
    question: 'What has many keys, yet cannot open a single door?',
    answer: 'A piano',
    accepted: ['piano', 'a piano', 'keyboard', 'a keyboard'],
    hint: 'You press the keys to play music or type.',
  },
  {
    id: 'r-candle',
    category: 'classic',
    question:
      'My life is measured in hours. I serve by being devoured. Thin, I am quick; fat, I am slow. Wind is my foe. What am I?',
    answer: 'A candle',
    accepted: ['candle', 'a candle'],
    hint: 'You light it when the power goes out.',
  },
  {
    id: 'r-shadow',
    category: 'classic',
    question:
      'I follow you all day long, disappear in complete darkness, and cannot be picked up. What am I?',
    answer: 'Your shadow',
    accepted: ['shadow', 'a shadow', 'my shadow', 'your shadow'],
    hint: 'It grows long near sunset.',
  },
  {
    id: 'r-sponge',
    category: 'everyday',
    question: 'What is full of holes, yet still holds water?',
    answer: 'A sponge',
    accepted: ['sponge', 'a sponge'],
    hint: 'You find it beside the kitchen sink.',
  },
  {
    id: 'r-letter-m',
    category: 'wordplay',
    question: 'What comes once in a minute, twice in a moment, and never in a thousand years?',
    answer: 'The letter M',
    accepted: ['m', 'letter m', 'the letter m'],
    hint: 'Look closely at the spelling of those words.',
  },
  {
    id: 'r-stamp',
    category: 'everyday',
    question: 'What can travel all around the world while staying in the same corner?',
    answer: 'A stamp',
    accepted: ['stamp', 'a stamp', 'postage stamp'],
    hint: 'Stick it on an envelope before mailing.',
  },
  {
    id: 'r-egg',
    category: 'everyday',
    question: 'What has to be broken before you can use it?',
    answer: 'An egg',
    accepted: ['egg', 'an egg'],
    hint: 'Tap it on the rim of a frying pan.',
  },
  {
    id: 'r-promise',
    category: 'wordplay',
    question: 'What can you break without touching it or dropping it?',
    answer: 'A promise',
    accepted: ['promise', 'a promise', 'silence', 'trust', 'record', 'a record'],
    hint: 'You make it with words and keep it with actions.',
  },
  {
    id: 'r-river',
    category: 'wordplay',
    question: 'What runs all day without legs, has a bed but never sleeps, and has a mouth but never eats?',
    answer: 'A river',
    accepted: ['river', 'a river', 'stream'],
    hint: 'It flows down to the sea.',
  },
  {
    id: 'r-age',
    category: 'logic',
    question: 'What goes up and never comes back down?',
    answer: 'Your age',
    accepted: ['age', 'your age', 'my age', 'time'],
    hint: 'It increases once every birthday.',
  },
  {
    id: 'r-comb',
    category: 'everyday',
    question: 'What has a row of teeth, yet can never bite?',
    answer: 'A comb',
    accepted: ['comb', 'a comb', 'saw', 'zipper'],
    hint: 'Use it after brushing or washing your hair.',
  },
  {
    id: 'r-silence',
    category: 'classic',
    question: 'What is so fragile that saying its name breaks it?',
    answer: 'Silence',
    accepted: ['silence', 'quiet'],
    hint: 'A whisper is enough to end it.',
  },
  {
    id: 'r-mirror',
    category: 'everyday',
    question: 'If you smile at me, I smile back. If you wave your left hand, I wave my right. What am I?',
    answer: 'A mirror',
    accepted: ['mirror', 'a mirror', 'reflection'],
    hint: 'It hangs above the bathroom basin.',
  },
  {
    id: 'r-tomorrow',
    category: 'logic',
    question: 'What is always coming, yet never actually arrives?',
    answer: 'Tomorrow',
    accepted: ['tomorrow', 'the future'],
    hint: 'Once it gets here, we call it today.',
  },
  {
    id: 'r-needle',
    category: 'wordplay',
    question: 'What has one eye, yet cannot see?',
    answer: 'A needle',
    accepted: ['needle', 'a needle', 'hurricane', 'storm', 'potato'],
    hint: 'Thread passes through its eye.',
  },
  {
    id: 'r-book',
    category: 'wordplay',
    question: 'What has a spine and hundreds of leaves, yet is neither animal nor tree?',
    answer: 'A book',
    accepted: ['book', 'a book', 'notebook'],
    hint: 'You open it to read a chapter.',
  },
  {
    id: 'r-onion',
    category: 'everyday',
    question: 'Take off my skin and I will not cry, but you probably will. What am I?',
    answer: 'An onion',
    accepted: ['onion', 'an onion'],
    hint: 'Chop it on a kitchen board.',
  },
  {
    id: 'r-breath',
    category: 'classic',
    question:
      'I am light as a feather, yet even the strongest person cannot hold me for five minutes. What am I?',
    answer: 'Your breath',
    accepted: ['breath', 'your breath', 'my breath', 'air'],
    hint: 'You take one in and let one out every few seconds.',
  },
  {
    id: 'r-darkness',
    category: 'classic',
    question: 'The more there is of me, the less you see. What am I?',
    answer: 'Darkness',
    accepted: ['darkness', 'dark', 'the dark', 'fog'],
    hint: 'Flip a light switch and I vanish.',
  },
  {
    id: 'r-deck',
    category: 'logic',
    question: 'What has thirteen hearts, yet no other organs?',
    answer: 'A deck of cards',
    accepted: ['deck of cards', 'a deck of cards', 'playing cards', 'cards', 'deck'],
    hint: 'Shuffle it before dealing.',
  },
  {
    id: 'r-short',
    category: 'wordplay',
    question: 'Which five-letter word becomes shorter when you add two letters to it?',
    answer: 'Short',
    accepted: ['short', 'the word short'],
    hint: 'Add E and R to the end.',
  },
  {
    id: 'r-coin',
    category: 'everyday',
    question: 'What has a head and a tail, yet no body in between?',
    answer: 'A coin',
    accepted: ['coin', 'a coin', 'rupee coin'],
    hint: 'Toss it before a cricket match.',
  },
  {
    id: 'r-umbrella',
    category: 'everyday',
    question: 'What goes up whenever the rain comes down?',
    answer: 'An umbrella',
    accepted: ['umbrella', 'an umbrella'],
    hint: 'Hold it over your head in monsoon showers.',
  },
  {
    id: 'r-alphabet',
    category: 'wordplay',
    question: 'What word contains all twenty-six letters of the alphabet?',
    answer: 'Alphabet',
    accepted: ['alphabet', 'the alphabet'],
    hint: 'Think of the container rather than a long word.',
  },
  {
    id: 'r-match',
    category: 'logic',
    question:
      'You enter a cold, dark cabin with one match. Inside are an oil lamp, a candle and a wood stove. Which do you light first?',
    answer: 'The match',
    accepted: ['match', 'the match', 'a match'],
    hint: 'Nothing else can burn until this one does.',
  },
];

export function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(a|an|the|my|your)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function checkRiddleAnswer(riddle: Riddle, guess: string): boolean {
  const norm = normalizeAnswer(guess);
  if (!norm) return false;
  return riddle.accepted.some((a) => normalizeAnswer(a) === norm);
}

export function pickRiddles(category: RiddleCategory | 'all', rng: Rng): Riddle[] {
  const pool = category === 'all' ? RIDDLES : RIDDLES.filter((r) => r.category === category);
  return shuffle(pool, rng);
}
