import { GAME_IDS, STICKERS, type GameId, type Sticker } from "./content";
import type { Rng } from "./questions";

export type GameStats = { rounds: number; firstTry: number; questions: number };

export type Progress = {
  stars: number;
  stickers: string[];
  trophies: number;
  levels: Record<GameId, number>;
  stats: Record<GameId, GameStats>;
  sound: boolean;
};

/** First-try correct answers (of 5) needed to move up a level. */
export const LEVEL_UP_AT = 4;
export const MAX_LEVEL = 3;

const perGame = <T>(make: () => T) =>
  Object.fromEntries(GAME_IDS.map((id) => [id, make()])) as Record<GameId, T>;

export function defaultProgress(): Progress {
  return {
    stars: 0,
    stickers: [],
    trophies: 0,
    levels: perGame(() => 1),
    stats: perGame(() => ({ rounds: 0, firstTry: 0, questions: 0 })),
    sound: true,
  };
}

export type RoundOutcome = {
  progress: Progress;
  starsEarned: number;
  sticker: Sticker | null;
  trophy: boolean;
  leveledUp: boolean;
};

/** Every finished round wins something: a new friend, or a trophy once the album is full. */
export function applyRoundResult(
  current: Progress,
  game: GameId,
  firstTryCorrect: number,
  questions: number,
  rng: Rng = Math.random,
): RoundOutcome {
  const unowned = STICKERS.filter((s) => !current.stickers.includes(s.id));
  const sticker = unowned.length > 0 ? (unowned[Math.floor(rng() * unowned.length)] ?? null) : null;
  const level = current.levels[game];
  const leveledUp = firstTryCorrect >= LEVEL_UP_AT && level < MAX_LEVEL;
  const stats = current.stats[game];

  const progress: Progress = {
    ...current,
    stars: current.stars + firstTryCorrect,
    stickers: sticker ? [...current.stickers, sticker.id] : current.stickers,
    trophies: sticker ? current.trophies : current.trophies + 1,
    levels: { ...current.levels, [game]: leveledUp ? level + 1 : level },
    stats: {
      ...current.stats,
      [game]: {
        rounds: stats.rounds + 1,
        firstTry: stats.firstTry + firstTryCorrect,
        questions: stats.questions + questions,
      },
    },
  };
  return { progress, starsEarned: firstTryCorrect, sticker, trophy: !sticker, leveledUp };
}

export function parseProgress(raw: string | null): Progress {
  const base = defaultProgress();
  if (!raw) return base;
  try {
    const data = JSON.parse(raw) as Partial<Progress>;
    return {
      stars: typeof data.stars === "number" ? data.stars : 0,
      stickers: Array.isArray(data.stickers) ? data.stickers.filter((s) => typeof s === "string") : [],
      trophies: typeof data.trophies === "number" ? data.trophies : 0,
      levels: { ...base.levels, ...(data.levels ?? {}) },
      stats: { ...base.stats, ...(data.stats ?? {}) },
      sound: data.sound !== false,
    };
  } catch {
    return base;
  }
}
