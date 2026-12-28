import { describe, expect, it } from "vitest";
import type { DictionaryWord } from "@/entities/progress/model";
import { findSeries, groupBySeries, mergeImport, parseEntries, parseText, splitSource, syncPlan } from "../rezka";

const entry = (word: string, translation: string, title: string, episode: string, o = {}) =>
  ({ key: word, word, translation, ipa: "", level: "B1", meaning: "", contexts: [{ sentence: `I ${word} it.`, sentenceUk: "…", title, episode, time: 5, url: "x" }], addedAt: 5, ...o });

describe("rezka", () => {
  it("reads JSON from the extension and skips entries without a translation", () => {
    const r = parseText(JSON.stringify({ dict: [entry("figure out", "зрозуміти", "Друзі", "Сезон 1, Серія 2"), entry("x", "", "Друзі", ""), { bad: 1 }] }));
    expect(r.skipped).toBe(2);
    expect(r.words[0]).toMatchObject({ en: "figure out", ua: "зрозуміти", series: "Друзі", episode: "Сезон 1, Серія 2", example: "I figure out it." });
  });
  it("reads the CSV the extension exports", () => {
    const csv = '\uFEFF"word","translation","level","ipa","pos","meaning","example","sentence","source"\r\n"hold on","зачекай, стривай","A2","","verb","","Hold on! — Стривай!","He said ""hold on"", ok?","Друзі, Сезон 1, Серія 10"';
    expect(parseText(csv).words[0]).toMatchObject({ ua: "зачекай, стривай", example: 'He said "hold on", ok?', series: "Друзі", episode: "Сезон 1, Серія 10" });
    expect(parseText("щось інше").words).toEqual([]);
  });
  it("splits source", () => {
    expect(splitSource("Дюна")).toEqual({ title: "Дюна", episode: "" });
    expect(splitSource("Люди, Х, 2 сезон, 3 серія")).toEqual({ title: "Люди, Х", episode: "2 сезон, 3 серія" });
  });
  it("syncs deletions both ways", () => {
    const inc = (...n: string[]) => parseEntries(n.map((x) => entry(x, `${x}-ua`, "Друзі", ""))).words;
    const app = mergeImport([], inc("aa", "bb", "cc")).changed;
    // перший запуск нічого не видаляє
    expect(syncPlan(app, [], null)).toMatchObject({ remove: [], seen: [] });
    // aa прибрали в розширенні; bb потренували — лишається; dd нове
    const trained = app.map((w) => (w.key === "bb" ? { ...w, lastReviewAt: 1 } : w));
    const p = syncPlan(trained, inc("cc", "dd"), ["aa", "bb", "cc"]);
    expect(p.remove).toEqual(["aa"]);
    expect(p.add.map((w) => w.en)).toEqual(["cc", "dd"]);
    // cc прибрали в додатку, у розширенні воно ще є — не повертається; після видалення й нового збереження — повертається
    const less = trained.filter((w) => w.key !== "cc");
    expect(syncPlan(less, inc("cc"), ["cc"]).add).toEqual([]);
    expect(syncPlan(less, inc("cc"), syncPlan(less, [], ["cc"]).seen).add).toHaveLength(1);
    // слова з уроків не чіпаємо
    expect(syncPlan([{ ...app[0], sessionId: "A2-02" }], [], ["aa"]).remove).toEqual([]);
  });
  it("keeps progress of existing words and imports only once", () => {
    const own: DictionaryWord = { key: "hold-on", en: "hold on", ua: "зачекати", sessionId: "A2-06", status: "learning", addedAt: 1, box: 3 };
    const { words } = parseText(JSON.stringify([entry("hold on", "стривай", "Друзі", "Серія 2"), entry("weird", "дивний", "Друзі", "Серія 10")]));
    const m = mergeImport([own], words);
    expect(m.added).toBe(1);
    expect(m.changed[0]).toMatchObject({ ua: "зачекати", box: 3, series: "Друзі", sessionId: "A2-06" });
    expect(mergeImport(m.changed, words)).toEqual({ changed: [], added: 0 });
    const g = groupBySeries(m.changed);
    expect(g[0].episodes.map((e) => e.title)).toEqual(["Серія 2", "Серія 10"]);
    expect(findSeries(m.changed, g[0].id)?.words).toHaveLength(2);
    expect(findSeries(m.changed, g[0].episodes[1].id)?.title).toBe("Друзі, Серія 10");
    expect(g[0].id).toMatch(/^[a-z0-9-]+$/);
  });
});
