import { describe, expect, it } from 'vitest';
import {
  ANSWERS,
  dailyWord,
  evaluateGuess,
  hintWord,
  isValidGuess,
  keyboardStates,
  remainingCandidates,
} from '@/lib/games/daily-word';
import { mulberry32 } from '@/lib/games/random';
import { checkRiddleAnswer, normalizeAnswer, pickRiddles, RIDDLES } from '@/lib/games/riddles';
import { buildQuiz, TRIVIA_BANK } from '@/lib/games/trivia';
import { computeTurn, filterSubjects, nextQuestion, SUBJECTS } from '@/lib/games/twenty-questions';
import { charStatuses, computeStats, PASSAGES, pickPassage } from '@/lib/games/typing-test';

describe('daily-word', () => {
  it('scores duplicate letters accurately', () => {
    // Answer has one E at index 4; guess has two Es (indexes 1 and 4): only index 4 is correct.
    expect(evaluateGuess('GEESE', 'CRANE')).toEqual(['absent', 'absent', 'absent', 'absent', 'correct']);
    // Answer HELLO has Ls at 2 and 3; guess LLALL has Ls at 0, 1, 3 and 4.
    // Index 3 is an exact match. One L is left, so index 0 is present and indexes 1 and 4 are absent.
    expect(evaluateGuess('LLALL', 'HELLO')).toEqual(['present', 'absent', 'absent', 'correct', 'absent']);
    expect(evaluateGuess('CRANE', 'CRANE')).toEqual(['correct', 'correct', 'correct', 'correct', 'correct']);
  });

  it('picks a deterministic daily word and narrows hint candidates', () => {
    const a = dailyWord(new Date(2026, 11, 11));
    const b = dailyWord(new Date(2026, 11, 11));
    const c = dailyWord(new Date(2026, 11, 12));
    expect(a).toEqual(b);
    expect(a.word).not.toBe(c.word);
    expect(isValidGuess(a.word)).toBe(true);
    expect(isValidGuess('12345')).toBe(false);
    expect(ANSWERS.length).toBeGreaterThan(500);

    const remaining = remainingCandidates(['SLATE', 'CRONY'], 'CRANE');
    expect(remaining).toContain('CRANE');
    expect(hintWord(['SLATE', 'CRONY'], 'CRANE').suggestion).not.toBeNull();
    expect(keyboardStates(['CRANE'], 'CRANE').C).toBe('correct');
  });
});

describe('typing-test', () => {
  it('computes WPM, accuracy and per-character statuses', () => {
    const target = 'hello world';
    expect(charStatuses(target, 'helxo')).toEqual([
      'correct',
      'correct',
      'correct',
      'wrong',
      'correct',
      'pending',
      'pending',
      'pending',
      'pending',
      'pending',
      'pending',
    ]);
    // 50 correct characters in 60 seconds = 10 WPM at 100% accuracy.
    const fifty = 'a'.repeat(50);
    const stats = computeStats(fifty, fifty, 60_000);
    expect(stats.wpm).toBe(10);
    expect(stats.rawWpm).toBe(10);
    expect(stats.accuracy).toBe(100);
    expect(stats.completed).toBe(true);

    const p = pickPassage(mulberry32(3), PASSAGES[0]?.id);
    expect(p.id).not.toBe(PASSAGES[0]?.id);
  });
});

describe('trivia and riddles', () => {
  it('builds shuffled category quizzes with valid answer indexes', () => {
    for (const q of TRIVIA_BANK) {
      expect(q.choices).toHaveLength(4);
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThan(4);
    }
    const india = buildQuiz('india', 10, mulberry32(5));
    expect(india.length).toBeGreaterThan(0);
    expect(india.every((q) => q.category === 'india')).toBe(true);
  });

  it('normalizes riddle answers by stripping articles and punctuation', () => {
    expect(normalizeAnswer('  A Map!! ')).toBe('map');
    const mapRiddle = RIDDLES.find((r) => r.id === 'r-map')!;
    expect(checkRiddleAnswer(mapRiddle, 'a map')).toBe(true);
    expect(checkRiddleAnswer(mapRiddle, 'Map!')).toBe(true);
    expect(checkRiddleAnswer(mapRiddle, 'compass')).toBe(false);
    expect(pickRiddles('logic', mulberry32(2)).every((r) => r.category === 'logic')).toBe(true);
  });
});

describe('twenty-questions decision tree', () => {
  it('identifies every subject in the dataset within 20 questions', () => {
    for (const target of SUBJECTS) {
      const history: { key: (typeof target.traits)[number]; answer: 'yes' | 'no' }[] = [];
      let turn = computeTurn(history);
      while (turn.question) {
        const answer = target.traits.includes(turn.question.key) ? 'yes' : 'no';
        history.push({ key: turn.question.key, answer });
        turn = computeTurn(history);
      }
      expect(turn.askedCount).toBeLessThanOrEqual(20);
      expect(turn.candidates.some((c) => c.id === target.id)).toBe(true);
    }
  });

  it('leaves candidates intact on unsure answers', () => {
    const q = nextQuestion(SUBJECTS, new Set());
    expect(q).not.toBeNull();
    expect(filterSubjects([{ key: q!.key, answer: 'unsure' }])).toHaveLength(SUBJECTS.length);
  });
});
