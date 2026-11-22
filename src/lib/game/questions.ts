import { COUNT_THINGS, WORDS, type GameId } from "./content";

export type Rng = () => number;

export type Visual =
  | { type: "word"; emoji: string; word: string; lowercase: boolean }
  | { type: "count"; emoji: string; count: number }
  | { type: "plus"; emoji: string; a: number; b: number; missing: boolean };

export type Question = {
  key: string;
  prompt: string;
  speak: string;
  answer: string;
  options: string[];
  visual: Visual;
};

export const ROUND_LENGTH = 5;

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}

function pick<T>(items: readonly T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)] as T;
}

function randInt(min: number, max: number, rng: Rng): number {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Unique numeric options, preferring close neighbours as distractors. */
export function numberOptions(answer: number, count: number, min: number, max: number, rng: Rng): string[] {
  const set = new Set<number>([answer]);
  const near = shuffle(
    [answer - 1, answer + 1, answer - 2, answer + 2, answer + 3, answer - 3].filter((n) => n >= min && n <= max),
    rng,
  );
  for (const n of near) {
    if (set.size >= count) break;
    set.add(n);
  }
  let guard = 0;
  while (set.size < count && guard++ < 200) set.add(randInt(min, max, rng));
  return shuffle([...set], rng).map(String);
}

const LETTERS = [...new Set(WORDS.map((w) => w.word.charAt(0).toUpperCase()))];

export const COUNT_RANGE: Record<number, [number, number]> = { 1: [1, 5], 2: [3, 10], 3: [5, 12] };
export const PLUS_MAX_SUM: Record<number, number> = { 1: 5, 2: 10, 3: 10 };

function letterQuestion(level: number, rng: Rng, used: Set<string>): Question {
  const lowercase = level >= 3;
  const optionCount = level === 1 ? 3 : 4;
  const pool = WORDS.filter((w) => !used.has(w.word));
  const item = pick(pool.length > 0 ? pool : WORDS, rng);
  const answerUpper = item.word.charAt(0).toUpperCase();
  const distractors = shuffle(
    LETTERS.filter((l) => l !== answerUpper),
    rng,
  ).slice(0, optionCount - 1);
  const fmt = (l: string) => (lowercase ? l.toLowerCase() : l);
  return {
    key: item.word,
    prompt: "Vilken bokstav börjar ordet på?",
    speak: `${item.word}. Vilken bokstav börjar ${item.word.toLowerCase()} på?`,
    answer: fmt(answerUpper),
    options: shuffle([answerUpper, ...distractors], rng).map(fmt),
    visual: { type: "word", emoji: item.emoji, word: item.word, lowercase },
  };
}

function countQuestion(level: number, rng: Rng, used: Set<string>): Question {
  const [min, max] = COUNT_RANGE[level] ?? [1, 5];
  const optionCount = level === 3 ? 4 : 3;
  let count = randInt(min, max, rng);
  let guard = 0;
  while (used.has(`c${count}`) && guard++ < 20) count = randInt(min, max, rng);
  const thing = pick(COUNT_THINGS, rng);
  return {
    key: `c${count}`,
    prompt: `Hur många ${thing.plural} ser du?`,
    speak: `Hur många ${thing.plural} ser du? Tryck och räkna!`,
    answer: String(count),
    options: numberOptions(count, optionCount, Math.max(0, min - 1), max + 1, rng),
    visual: { type: "count", emoji: thing.emoji, count },
  };
}

function plusQuestion(level: number, rng: Rng, used: Set<string>): Question {
  const thing = pick(COUNT_THINGS, rng);
  let a = 1;
  let b = 1;
  let guard = 0;
  do {
    if (level >= 3) {
      a = randInt(1, 9, rng);
      b = 10 - a;
    } else {
      const maxSum = PLUS_MAX_SUM[level] ?? 5;
      const sum = randInt(2, maxSum, rng);
      a = randInt(1, sum - 1, rng);
      b = sum - a;
    }
  } while (used.has(`p${a}+${b}`) && guard++ < 30);

  if (level >= 3) {
    return {
      key: `p${a}+${b}`,
      prompt: "Hur många fattas till 10?",
      speak: `${a} plus hur många blir tio?`,
      answer: String(b),
      options: numberOptions(b, 4, 1, 9, rng),
      visual: { type: "plus", emoji: thing.emoji, a, b, missing: true },
    };
  }
  const sum = a + b;
  return {
    key: `p${a}+${b}`,
    prompt: "Hur mycket blir det?",
    speak: `${a} plus ${b}. Hur mycket blir det?`,
    answer: String(sum),
    options: numberOptions(sum, level === 1 ? 3 : 4, 1, 10, rng),
    visual: { type: "plus", emoji: thing.emoji, a, b, missing: false },
  };
}

export function makeRound(game: GameId, level: number, rng: Rng = Math.random): Question[] {
  const used = new Set<string>();
  const make = game === "bokstaver" ? letterQuestion : game === "rakna" ? countQuestion : plusQuestion;
  const round: Question[] = [];
  for (let i = 0; i < ROUND_LENGTH; i++) {
    const q = make(level, rng, used);
    used.add(q.key);
    round.push(q);
  }
  return round;
}
