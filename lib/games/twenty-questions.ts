// 20 Questions: deterministic information-gain decision tree over a built-in dataset (no runtime AI).

export type Answer = 'yes' | 'no' | 'unsure';

export type TraitKey =
  | 'living'
  | 'animal'
  | 'mammal'
  | 'flies'
  | 'water'
  | 'food'
  | 'sweet'
  | 'place'
  | 'electronic'
  | 'portable'
  | 'madeOfMetal'
  | 'biggerThanCar'
  | 'fitsInPocket'
  | 'foundInHome'
  | 'usedDaily'
  | 'natural'
  | 'hasWheels'
  | 'makesSound'
  | 'india';

export interface QuestionDef {
  readonly key: TraitKey;
  readonly text: string;
}

export const QUESTIONS: readonly QuestionDef[] = [
  { key: 'living', text: 'Is it a living thing?' },
  { key: 'animal', text: 'Is it an animal?' },
  { key: 'mammal', text: 'Is it a mammal?' },
  { key: 'flies', text: 'Can it fly?' },
  { key: 'water', text: 'Does it live in or mostly belong on water?' },
  { key: 'food', text: 'Is it something people eat or drink?' },
  { key: 'sweet', text: 'Is it usually sweet?' },
  { key: 'place', text: 'Is it a place or landmark?' },
  { key: 'electronic', text: 'Does it run on electricity or a battery?' },
  { key: 'portable', text: 'Can one person carry it easily?' },
  { key: 'madeOfMetal', text: 'Is it mostly made of metal?' },
  { key: 'biggerThanCar', text: 'Is it bigger than a car?' },
  { key: 'fitsInPocket', text: 'Can it fit inside a coat pocket?' },
  { key: 'foundInHome', text: 'Do most homes have one?' },
  { key: 'usedDaily', text: 'Do many people use or see it every day?' },
  { key: 'natural', text: 'Is it made by nature rather than humans?' },
  { key: 'hasWheels', text: 'Does it have wheels?' },
  { key: 'makesSound', text: 'Is making sound or music a main part of what it does?' },
  { key: 'india', text: 'Is it especially famous in India?' },
];

export interface Subject {
  readonly id: string;
  readonly name: string;
  readonly group: 'Animal' | 'Object' | 'Food' | 'Place';
  readonly traits: readonly TraitKey[];
}

export const SUBJECTS: readonly Subject[] = [
  // Animals
  {
    id: 'elephant',
    name: 'Elephant',
    group: 'Animal',
    traits: ['living', 'animal', 'mammal', 'biggerThanCar', 'natural', 'india'],
  },
  {
    id: 'tiger',
    name: 'Bengal tiger',
    group: 'Animal',
    traits: ['living', 'animal', 'mammal', 'natural', 'india'],
  },
  {
    id: 'dog',
    name: 'Dog',
    group: 'Animal',
    traits: ['living', 'animal', 'mammal', 'foundInHome', 'usedDaily', 'natural'],
  },
  {
    id: 'cat',
    name: 'House cat',
    group: 'Animal',
    traits: ['living', 'animal', 'mammal', 'portable', 'foundInHome', 'natural'],
  },
  {
    id: 'dolphin',
    name: 'Dolphin',
    group: 'Animal',
    traits: ['living', 'animal', 'mammal', 'water', 'natural', 'makesSound'],
  },
  {
    id: 'whale',
    name: 'Blue whale',
    group: 'Animal',
    traits: ['living', 'animal', 'mammal', 'water', 'biggerThanCar', 'natural'],
  },
  {
    id: 'bat',
    name: 'Bat',
    group: 'Animal',
    traits: ['living', 'animal', 'mammal', 'flies', 'portable', 'natural'],
  },
  { id: 'eagle', name: 'Eagle', group: 'Animal', traits: ['living', 'animal', 'flies', 'natural'] },
  {
    id: 'peacock',
    name: 'Peacock',
    group: 'Animal',
    traits: ['living', 'animal', 'flies', 'natural', 'india'],
  },
  { id: 'penguin', name: 'Penguin', group: 'Animal', traits: ['living', 'animal', 'water', 'natural'] },
  {
    id: 'octopus',
    name: 'Octopus',
    group: 'Animal',
    traits: ['living', 'animal', 'water', 'portable', 'natural'],
  },
  {
    id: 'bee',
    name: 'Honeybee',
    group: 'Animal',
    traits: ['living', 'animal', 'flies', 'fitsInPocket', 'natural', 'makesSound'],
  },
  {
    id: 'turtle',
    name: 'Sea turtle',
    group: 'Animal',
    traits: ['living', 'animal', 'water', 'natural', 'portable'],
  },
  // Plants / living non-animals
  {
    id: 'banyan',
    name: 'Banyan tree',
    group: 'Place',
    traits: ['living', 'biggerThanCar', 'natural', 'india'],
  },
  { id: 'sunflower', name: 'Sunflower', group: 'Object', traits: ['living', 'portable', 'natural'] },
  // Food
  {
    id: 'mango',
    name: 'Mango',
    group: 'Food',
    traits: ['food', 'sweet', 'portable', 'fitsInPocket', 'natural', 'india'],
  },
  {
    id: 'banana',
    name: 'Banana',
    group: 'Food',
    traits: ['food', 'sweet', 'portable', 'usedDaily', 'natural'],
  },
  { id: 'samosa', name: 'Samosa', group: 'Food', traits: ['food', 'portable', 'fitsInPocket', 'india'] },
  {
    id: 'chai',
    name: 'Masala chai',
    group: 'Food',
    traits: ['food', 'sweet', 'portable', 'foundInHome', 'usedDaily', 'india'],
  },
  { id: 'pizza', name: 'Pizza', group: 'Food', traits: ['food', 'portable'] },
  { id: 'ice-cream', name: 'Ice cream', group: 'Food', traits: ['food', 'sweet', 'portable', 'foundInHome'] },
  {
    id: 'chocolate',
    name: 'Chocolate bar',
    group: 'Food',
    traits: ['food', 'sweet', 'portable', 'fitsInPocket'],
  },
  {
    id: 'rice',
    name: 'Bowl of rice',
    group: 'Food',
    traits: ['food', 'portable', 'foundInHome', 'usedDaily', 'natural'],
  },
  // Objects
  {
    id: 'phone',
    name: 'Smartphone',
    group: 'Object',
    traits: ['electronic', 'portable', 'fitsInPocket', 'foundInHome', 'usedDaily', 'makesSound'],
  },
  {
    id: 'laptop',
    name: 'Laptop',
    group: 'Object',
    traits: ['electronic', 'portable', 'foundInHome', 'usedDaily', 'madeOfMetal'],
  },
  {
    id: 'fridge',
    name: 'Refrigerator',
    group: 'Object',
    traits: ['electronic', 'madeOfMetal', 'foundInHome', 'usedDaily'],
  },
  { id: 'bicycle', name: 'Bicycle', group: 'Object', traits: ['madeOfMetal', 'hasWheels', 'usedDaily'] },
  {
    id: 'train',
    name: 'Passenger train',
    group: 'Object',
    traits: ['electronic', 'madeOfMetal', 'biggerThanCar', 'hasWheels', 'usedDaily'],
  },
  {
    id: 'airplane',
    name: 'Airplane',
    group: 'Object',
    traits: ['flies', 'madeOfMetal', 'biggerThanCar', 'hasWheels', 'makesSound'],
  },
  { id: 'sailboat', name: 'Sailboat', group: 'Object', traits: ['water', 'biggerThanCar'] },
  {
    id: 'guitar',
    name: 'Acoustic guitar',
    group: 'Object',
    traits: ['portable', 'foundInHome', 'makesSound'],
  },
  { id: 'piano', name: 'Grand piano', group: 'Object', traits: ['biggerThanCar', 'makesSound'] },
  {
    id: 'watch',
    name: 'Wristwatch',
    group: 'Object',
    traits: ['portable', 'fitsInPocket', 'madeOfMetal', 'usedDaily'],
  },
  { id: 'umbrella', name: 'Umbrella', group: 'Object', traits: ['portable', 'foundInHome'] },
  { id: 'book', name: 'Paperback book', group: 'Object', traits: ['portable', 'foundInHome', 'usedDaily'] },
  {
    id: 'key',
    name: 'House key',
    group: 'Object',
    traits: ['portable', 'fitsInPocket', 'madeOfMetal', 'foundInHome', 'usedDaily'],
  },
  {
    id: 'compass',
    name: 'Magnetic compass',
    group: 'Object',
    traits: ['portable', 'fitsInPocket', 'madeOfMetal'],
  },
  {
    id: 'coin',
    name: 'Coin',
    group: 'Object',
    traits: ['portable', 'fitsInPocket', 'madeOfMetal', 'usedDaily'],
  },
  { id: 'cricket-bat', name: 'Cricket bat', group: 'Object', traits: ['portable', 'india'] },
  {
    id: 'headphones',
    name: 'Headphones',
    group: 'Object',
    traits: ['electronic', 'portable', 'foundInHome', 'makesSound'],
  },
  // Places & natural wonders
  { id: 'taj-mahal', name: 'Taj Mahal', group: 'Place', traits: ['place', 'biggerThanCar', 'india'] },
  { id: 'everest', name: 'Mount Everest', group: 'Place', traits: ['place', 'biggerThanCar', 'natural'] },
  { id: 'ocean', name: 'Ocean', group: 'Place', traits: ['place', 'water', 'biggerThanCar', 'natural'] },
  {
    id: 'lighthouse',
    name: 'Lighthouse',
    group: 'Place',
    traits: ['place', 'water', 'electronic', 'biggerThanCar'],
  },
  { id: 'library', name: 'Public library', group: 'Place', traits: ['place', 'biggerThanCar', 'usedDaily'] },
];

export interface HistoryStep {
  readonly key: TraitKey;
  readonly answer: Answer;
}

export function hasTrait(subject: Subject, key: TraitKey): boolean {
  return subject.traits.includes(key);
}

/** Filters subjects consistent with all definite yes/no answers. `unsure` leaves both sides in. */
export function filterSubjects(history: readonly HistoryStep[]): Subject[] {
  return SUBJECTS.filter((subject) =>
    history.every((step) => {
      if (step.answer === 'unsure') return true;
      const present = hasTrait(subject, step.key);
      return step.answer === 'yes' ? present : !present;
    }),
  );
}

/**
 * Picks the unasked question that splits `candidates` closest to 50/50 (maximum information gain).
 * Returns null when 1 or fewer candidates remain or no question can separate them.
 */
export function nextQuestion(
  candidates: readonly Subject[],
  asked: ReadonlySet<TraitKey>,
): QuestionDef | null {
  if (candidates.length <= 1) return null;
  const half = candidates.length / 2;
  let best: QuestionDef | null = null;
  let bestDistance = Infinity;

  for (const q of QUESTIONS) {
    if (asked.has(q.key)) continue;
    let yesCount = 0;
    for (const s of candidates) if (hasTrait(s, q.key)) yesCount += 1;
    if (yesCount === 0 || yesCount === candidates.length) continue;
    const distance = Math.abs(yesCount - half);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = q;
    }
  }
  return best;
}

export interface TreeTurn {
  readonly candidates: readonly Subject[];
  readonly question: QuestionDef | null;
  readonly guess: Subject | null;
  readonly askedCount: number;
}

export function computeTurn(history: readonly HistoryStep[]): TreeTurn {
  const candidates = filterSubjects(history);
  const asked = new Set(history.map((h) => h.key));
  if (candidates.length <= 1 || history.length >= 20) {
    return {
      candidates,
      question: null,
      guess: candidates[0] ?? null,
      askedCount: history.length,
    };
  }
  const question = nextQuestion(candidates, asked);
  return {
    candidates,
    question,
    guess: question ? null : (candidates[0] ?? null),
    askedCount: history.length,
  };
}
