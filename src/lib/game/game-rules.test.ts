import { describe, expect, it } from "vitest";
import { makeRound, ROUND_LENGTH } from "./questions";
import { applyRoundResult, defaultProgress, LEVEL_UP_AT, MAX_LEVEL } from "./progress";
import { GAME_IDS, STICKERS } from "./content";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe("rounds", () => {
  it("has five questions per round", () => {
    for (const game of GAME_IDS) expect(makeRound(game, 1, seeded(3))).toHaveLength(5);
    expect(ROUND_LENGTH).toBe(5);
  });

  it("always offers the right answer among unique options", () => {
    for (let seed = 1; seed < 60; seed++) {
      for (const game of GAME_IDS) {
        for (const level of [1, 2, 3]) {
          for (const q of makeRound(game, level, seeded(seed))) {
            expect(q.options).toContain(q.answer);
            expect(new Set(q.options).size).toBe(q.options.length);
          }
        }
      }
    }
  });

  it("keeps level 1 counting at 1–5 and level 1 sums at most 5", () => {
    for (let seed = 1; seed < 40; seed++) {
      for (const q of makeRound("rakna", 1, seeded(seed))) {
        const n = Number(q.answer);
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(5);
      }
      for (const q of makeRound("plus", 1, seeded(seed))) expect(Number(q.answer)).toBeLessThanOrEqual(5);
    }
  });

  it("level 3 plus asks for tiokamrater that make 10", () => {
    for (const q of makeRound("plus", 3, seeded(7))) {
      if (q.visual.type !== "plus") throw new Error("wrong visual");
      expect(q.visual.a + Number(q.answer)).toBe(10);
    }
  });
});

describe("rewards", () => {
  it("gives one star per first-try answer and a new friend every round", () => {
    const out = applyRoundResult(defaultProgress(), "bokstaver", 2, 5, seeded(1));
    expect(out.progress.stars).toBe(2);
    expect(out.sticker).not.toBeNull();
    expect(out.progress.stickers).toHaveLength(1);
  });

  it("levels up at 4 of 5 first-try answers, not at 3, and caps at level 3", () => {
    expect(LEVEL_UP_AT).toBe(4);
    expect(applyRoundResult(defaultProgress(), "rakna", 3, 5).progress.levels.rakna).toBe(1);
    expect(applyRoundResult(defaultProgress(), "rakna", 4, 5).progress.levels.rakna).toBe(2);
    const top = { ...defaultProgress(), levels: { bokstaver: 1, rakna: MAX_LEVEL, plus: 1 } };
    expect(applyRoundResult(top, "rakna", 5, 5).progress.levels.rakna).toBe(3);
  });

  it("gives a trophy once all friends are collected", () => {
    const full = { ...defaultProgress(), stickers: STICKERS.map((s) => s.id) };
    const out = applyRoundResult(full, "plus", 5, 5);
    expect(out.sticker).toBeNull();
    expect(out.progress.trophies).toBe(1);
  });
});
