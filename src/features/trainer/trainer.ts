import type { DictionaryWord } from "@/entities/progress/model";
import { matchesAny } from "@/shared/lib/text";

/**
 * Тренування слів: кожне слово проходить кілька вправ від легшої до важчої.
 * Помилка повертає ту саму вправу трохи пізніше; у кінці слово отримує оцінку для інтервального повторення.
 */
export type Kind = "intro" | "listen" | "pickUa" | "pickEn" | "build" | "gap" | "type";
export type Task = { key: string; kind: Kind };
export type Grade = "again" | "hard" | "good";

export const TRAIN_SIZE = 7;
const RETRY_AFTER = 3;

const strip = (s: string) => s.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Слово, яке можна однозначно написати: без варіантів через «/», трикрапок і пояснень. */
export function writable(en: string): string | null {
  const s = strip(en).replace(/[.!?]+$/, "");
  return s && s.length <= 34 && /^[A-Za-z][A-Za-z' -]*$/.test(s) && s.split(" ").length <= 5 ? s : null;
}

/** Речення-приклад із пропуском. Шукає будь-який варіант слова, зокрема у зміненій формі (child → children). */
export function makeGap(w: DictionaryWord): { before: string; answer: string; after: string } | null {
  if (!w.example) return null;
  const variants = strip(w.en).split(/\s*[/—]\s*/).map((v) => v.replace(/^(a|an|the|to)\s+/i, "").replace(/[.!?…]+$/, "").trim())
    .filter((v) => /^[A-Za-z][A-Za-z' -]*$/.test(v));
  for (const v of variants.sort((a, b) => b.length - a.length)) {
    const words = v.split(" ");
    const stem = words.length === 1 && v.length >= 4 ? `${escape(v.slice(0, v.length - (/[ey]$/.test(v) ? 1 : 0)))}[a-z]{0,4}` : escape(v);
    const m = new RegExp(`\\b${stem}(?![A-Za-z'])`, "i").exec(w.example);
    if (!m) continue;
    const before = w.example.slice(0, m.index), after = w.example.slice(m.index + m[0].length);
    if (/[A-Za-z]/.test(before + after)) return { before, answer: m[0], after };
  }
  return null;
}

export function planFor(w: DictionaryWord, canPick: boolean): Kind[] {
  const write = !!writable(w.en), gap = !!makeGap(w), box = w.box ?? 0;
  const list: (Kind | false)[] = !w.lastReviewAt
    ? ["intro", canPick && "pickUa", canPick && "pickEn", write && "build", gap ? "gap" : write && "type"]
    : box < 2
      ? [canPick && (write ? "listen" : "pickUa"), canPick && "pickEn", write && "build", gap && "gap", write && !gap && "type"]
      : [canPick && !write && "pickEn", gap && "gap", write && "type"];
  const plan = list.filter(Boolean) as Kind[];
  return plan.length ? plan : ["intro"];
}

/** Перемішана черга по колах: спершу перша вправа всіх слів, потім друга… */
export function buildQueue(words: DictionaryWord[], canPick: boolean, rnd: () => number = Math.random): Task[] {
  const plans = words.map((w) => ({ key: w.key, plan: planFor(w, canPick) }));
  const rounds = Math.max(0, ...plans.map((p) => p.plan.length));
  return Array.from({ length: rounds }, (_, r) => {
    // коротші плани вирівнюємо по кінцю, щоб знайомі слова не закінчувалися всі одразу
    const row = plans.flatMap(({ key, plan }) => { const i = r - (rounds - plan.length); return i >= 0 ? [{ key, kind: plan[i] }] : []; });
    return shuffle(row, rnd);
  }).flat();
}

export function shuffle<T>(list: T[], rnd: () => number = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Черга після відповіді на перше завдання. */
export function advance(queue: Task[], ok: boolean): Task[] {
  const [cur, ...rest] = queue;
  if (!cur || ok) return rest;
  const at = Math.min(RETRY_AFTER, rest.length);
  return [...rest.slice(0, at), cur, ...rest.slice(at)];
}

export const gradeFor = (errors: number): Grade => (errors === 0 ? "good" : errors === 1 ? "hard" : "again");

/** Варіанти відповіді: правильний і до трьох схожих, спершу з тієї ж теми чи серіалу. */
export function optionsFor(w: DictionaryWord, pool: DictionaryWord[], side: "en" | "ua", rnd: () => number = Math.random): string[] {
  const same = (x: DictionaryWord) => (w.series ? x.series === w.series : x.sessionId === w.sessionId);
  const seen = new Set([w.ua.toLowerCase(), w.en.toLowerCase()]);
  const others: string[] = [];
  for (const x of [...shuffle(pool.filter(same), rnd), ...shuffle(pool.filter((x) => !same(x)), rnd)]) {
    if (others.length === 3) break;
    if (x.key === w.key || !x.ua || seen.has(x.ua.toLowerCase()) || seen.has(x.en.toLowerCase())) continue;
    seen.add(x.ua.toLowerCase()); seen.add(x.en.toLowerCase());
    others.push(x[side]);
  }
  return shuffle([w[side], ...others], rnd);
}

/** Що складаємо: «a snack» → snack літерами, а не дві плитки «a» і «snack». */
export function buildTarget(en: string): string {
  const s = writable(en) ?? en, bare = s.replace(/^(a|an|the|to)\s+/i, "");
  return bare.includes(" ") ? s : bare;
}

/** Шматочки для складання: літери для слова, слова для виразу. */
export function pieces(en: string, rnd: () => number = Math.random): string[] {
  const s = buildTarget(en);
  const list = s.includes(" ") ? s.split(" ") : [...s];
  for (let i = 0; i < 5; i++) { const mixed = shuffle(list, rnd); if (mixed.join("|") !== list.join("|")) return mixed; }
  return list;
}

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** «typo» — одна зайва, пропущена чи переплутана літера в довшому слові: зараховуємо, але показуємо як правильно. */
export function checkTyped(input: string, answers: string[]): "ok" | "typo" | "wrong" {
  const bare = (s: string) => strip(s).replace(/^(a|an|the|to)\s+/i, "");
  if (matchesAny(input, answers) || matchesAny(bare(input), answers.map(bare))) return "ok";
  const v = bare(input).toLowerCase();
  return answers.some((a) => { const b = bare(a).toLowerCase(); return b.length >= 6 && distance(v, b) === 1; }) ? "typo" : "wrong";
}
