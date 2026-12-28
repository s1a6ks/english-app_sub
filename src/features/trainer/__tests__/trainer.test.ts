import { describe, expect, it } from "vitest";
import type { DictionaryWord } from "@/entities/progress/model";
import { advance, buildQueue, checkTyped, gradeFor, makeGap, optionsFor, pieces, planFor, writable } from "../trainer";

const W = (en: string, ua: string, o: Partial<DictionaryWord> = {}): DictionaryWord => ({ key: en, en, ua, sessionId: "A2-07", status: "new", addedAt: 1, ...o });

describe("trainer", () => {
  it("knows which words can be typed", () => {
    expect(writable("get married (to)")).toBe("get married");
    expect(writable("Hurry up!")).toBe("Hurry up");
    for (const x of ["foot / feet", "What does … mean?", "the 3rd of May"]) expect(writable(x)).toBeNull();
  });
  it("makes gaps from examples, also for changed forms and variants", () => {
    expect(makeGap(W("tooth / teeth", "зуб", { example: "Brush your teeth!" }))?.answer).toBe("teeth");
    expect(makeGap(W("a beach", "пляж", { example: "The beaches are beautiful." }))?.answer).toBe("beaches");
    expect(makeGap(W("study", "вчитися", { example: "She studied hard." }))?.answer).toBe("studied");
    expect(makeGap(W("look up", "шукати", { example: "I looked it up online." }))).toBeNull();
    expect(makeGap(W("Hurry up", "поспішай", { example: "Hurry up!" }))).toBeNull();
    expect(makeGap(W("cat", "кіт", { example: "A category." }))).toBeNull();
  });
  it("gives new words an intro and harder tasks to known ones", () => {
    expect(planFor(W("cook", "готувати"), true)).toEqual(["intro", "pickUa", "pickEn", "build", "type"]);
    expect(planFor(W("cook", "готувати", { lastReviewAt: 1, box: 3 }), true)).toEqual(["type"]);
    expect(planFor(W("foot / feet", "стопа"), false)).toEqual(["intro"]);
  });
  it("keeps the order of tasks for every word and repeats mistakes later", () => {
    const words = [W("cook", "готувати"), W("knife", "ніж"), W("plate", "тарілка", { lastReviewAt: 1, box: 1 })];
    const q = buildQueue(words, true);
    for (const w of words) expect(q.filter((t) => t.key === w.key).map((t) => t.kind)).toEqual(planFor(w, true));
    expect(advance(q, true)).toHaveLength(q.length - 1);
    const again = advance(q, false);
    expect(again).toHaveLength(q.length);
    expect(again[3]).toEqual(q[0]);
    expect(advance([q[0]], false)).toEqual([q[0]]);
  });
  it("offers unique options with the right one", () => {
    const pool = [W("knife", "ніж"), W("blade", "ніж"), W("plate", "тарілка"), W("cup", "чашка"), W("spoon", "ложка"), W("fork", "виделка")];
    for (let i = 0; i < 30; i++) {
      const o = optionsFor(pool[0], pool, "ua");
      expect(o).toContain("ніж"); expect(new Set(o).size).toBe(4);
      expect(optionsFor(pool[0], pool, "en")).not.toContain("blade");
    }
  });
  it("checks typed answers softly", () => {
    expect(checkTyped("Get married", ["get married (to)"])).toBe("ok");
    expect(checkTyped("beach", ["a beach"])).toBe("ok");
    expect(checkTyped("neigbour", ["neighbour"])).toBe("typo");
    expect(checkTyped("cap", ["cup"])).toBe("wrong");
    expect(checkTyped("", ["cup"])).toBe("wrong");
  });
  it("grades and splits", () => {
    expect([0, 1, 2].map(gradeFor)).toEqual(["good", "hard", "again"]);
    expect(pieces("knife").sort().join("")).toBe("efikn");
    expect(pieces("a snack").sort().join("")).toBe("ackns");
    expect(pieces("hurry up").sort()).toEqual(["hurry", "up"]);
  });
});
