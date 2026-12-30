import { z } from "zod";
import type { DictionaryWord } from "@/entities/progress/model";
import { wordKey } from "@/shared/lib/text";

/** Слова з розширення «Rezka Subs Tutor»: приходять напряму з Chrome або файлом/текстом (CSV чи JSON). */
export const REZKA = "rezka";

const str = z.string().nullish().transform((s) => (s ?? "").trim());
const Context = z.object({ sentence: str, sentenceUk: str, title: str, episode: str });
const Entry = z.object({
  word: z.string().trim().min(1).max(120), translation: str, ipa: str, level: str, meaning: str,
  exampleEn: str, exampleUk: str, contexts: z.array(Context).nullish(), addedAt: z.number().nullish(),
});

export type ImportWord = Omit<DictionaryWord, "key" | "sessionId" | "status">;

const opt = (s: string) => s || undefined;

function fromEntry(raw: unknown): ImportWord | null {
  const r = Entry.safeParse(raw);
  if (!r.success) return null;
  const e = r.data;
  // розширення додає нові речення на початок; перше місце, де слово трапилось, — останнє в списку
  const c = e.contexts?.[e.contexts.length - 1];
  const ua = e.translation || e.meaning;
  if (!ua || !/[A-Za-z]/.test(e.word)) return null;
  return {
    en: e.word, ua, series: c?.title || "Інші фільми", episode: opt(c?.episode ?? ""),
    example: opt(c?.sentence || e.exampleEn), exampleUa: opt(c?.sentence ? c.sentenceUk : e.exampleUk),
    ipa: opt(e.ipa), level: opt(e.level), meaning: e.translation ? opt(e.meaning) : undefined, addedAt: e.addedAt ?? Date.now(),
  };
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [[]];
  let cell = "", quoted = false;
  const push = () => { rows[rows.length - 1].push(cell); cell = ""; };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = false; else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") push();
    else if (ch === "\n") { push(); rows.push([]); }
    else if (ch !== "\r") cell += ch;
  }
  push();
  return rows.filter((r) => r.some(Boolean));
}

/** «Friends, Сезон 1, Серія 2» → назва і серія. */
export function splitSource(s: string): { title: string; episode: string } {
  const m = /^(.*?),\s*((?:\d+\s*)?(?:сезон|серія|серия|season|episode).*)$/iu.exec(s.trim());
  return m ? { title: m[1], episode: m[2] } : { title: s.trim(), episode: "" };
}

export type Parsed = { words: ImportWord[]; skipped: number };

export function parseEntries(list: unknown): Parsed {
  if (!Array.isArray(list)) return { words: [], skipped: 0 };
  const words = list.slice(0, 5000).map(fromEntry);
  return { words: words.filter((w): w is ImportWord => !!w), skipped: words.filter((w) => !w).length };
}

/** Текст із буфера або файл: JSON чи CSV із розширення. */
export function parseText(raw: string): Parsed {
  const text = raw.replace(/^\uFEFF/, "").trim();
  if (/^[[{]/.test(text)) {
    try { const j = JSON.parse(text); return parseEntries(Array.isArray(j) ? j : j?.dict); } catch { return { words: [], skipped: 0 }; }
  }
  const [head, ...rows] = parseCsv(text);
  if (!head?.includes("word") || !head.includes("translation")) return { words: [], skipped: 0 };
  return parseEntries(rows.map((r) => {
    const g = (k: string) => r[head.indexOf(k)] ?? "";
    const [exampleEn = "", exampleUk = ""] = g("example").split(" — ");
    return { word: g("word"), translation: g("translation"), level: g("level"), ipa: g("ipa"), meaning: g("meaning"), exampleEn, exampleUk,
      contexts: [{ sentence: g("sentence"), ...splitSource(g("source")) }] };
  }));
}

/** Об'єднує імпорт зі словником: навчальний прогрес наявних слів не змінюється. Повертає лише змінені слова. */
export function mergeImport(current: DictionaryWord[], incoming: ImportWord[]): { changed: DictionaryWord[]; added: number } {
  const byKey = new Map(current.map((w) => [w.key, w]));
  const changed = new Map<string, DictionaryWord>();
  let added = 0;
  for (const w of incoming) {
    const key = wordKey(w.en), old = byKey.get(key);
    if (!old) {
      const n: DictionaryWord = { ...w, key, sessionId: REZKA, status: "new" };
      byKey.set(key, n); changed.set(key, n); added++;
    } else if (!old.series) {
      const n = { ...old, series: w.series, episode: w.episode, ipa: old.ipa ?? w.ipa, level: old.level ?? w.level, meaning: old.meaning ?? w.meaning, example: old.example ?? w.example, exampleUa: old.example ? old.exampleUa : w.exampleUa };
      byKey.set(key, n); changed.set(key, n);
    }
  }
  return { changed: [...changed.values()], added };
}

/**
 * Синхронізація з розширенням. `seen` — ключі, які були в розширенні минулого разу (null — перший запуск).
 * Нове в розширенні → додати. Було, але в додатку вже немає → видалено тут, не повертати.
 * Було в розширенні й зникло → видалено там: прибираємо й тут, якщо слово ще не тренували (вивчене не губимо).
 */
export function syncPlan(current: DictionaryWord[], incoming: ImportWord[], seen: string[] | null): { add: ImportWord[]; remove: string[]; seen: string[] } {
  const here = new Set(current.map((w) => w.key));
  const before = new Set(seen ?? []);
  const now = new Set(incoming.map((w) => wordKey(w.en)));
  return {
    add: incoming.filter((w) => { const k = wordKey(w.en); return here.has(k) || !before.has(k); }),
    remove: current.filter((w) => w.sessionId === REZKA && !w.lastReviewAt && before.has(w.key) && !now.has(w.key)).map((w) => w.key),
    seen: [...now],
  };
}

/* ---------- Перевірка через Claude ---------- */

export const CHECK_BATCH = 8;
export const needsCheck = (w: DictionaryWord) => w.sessionId === REZKA && !w.checkedAt;

const Checked = z.object({
  id: z.coerce.number(),
  base: z.string().trim().min(1).max(60).regex(/^[A-Za-z][A-Za-z0-9 '’\-.,!?]*$/),
  ua: z.string().trim().min(1).max(90).regex(/[а-яіїєґ]/i).refine((s) => !/[ыэъё]/i.test(s)),
  sentenceUa: str,
  level: z.string().transform((s) => /[ABC][12]/.exec(s.toUpperCase())?.[0] ?? ""),
  ipa: str,
  note: str,
});

/** Зіставляє відповідь Claude зі словами; неповні чи дивні пункти пропускає — слово лишається як було. */
export function applyCheck(batch: DictionaryWord[], answer: unknown[], now = Date.now()): DictionaryWord[] {
  return answer.flatMap((raw) => {
    const r = Checked.safeParse(raw);
    const w = r.success ? batch[r.data.id - 1] : undefined;
    if (!r.success || !w) return [];
    const a = r.data, base = a.base.replace(/’/g, "'");
    const same = base.toLowerCase() === w.en.toLowerCase();
    return [{
      ...w, en: same ? w.en : base, heard: same ? w.heard : w.heard ?? w.en, ua: a.ua,
      exampleUa: w.example ? a.sentenceUa || w.exampleUa : w.exampleUa,
      level: a.level || w.level, ipa: a.ipa || (same ? w.ipa : undefined), meaning: a.note || w.meaning, checkedAt: now,
    }];
  });
}

/* ---------- Групи: серіал → серії ---------- */

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
export const seriesId = (title: string, episode?: string) => `s-${hash(title)}${episode === undefined ? "" : `-${hash(episode)}`}`;

export type SeriesGroup = { id: string; title: string; words: DictionaryWord[]; episodes: { id: string; title: string; words: DictionaryWord[] }[] };

export function groupBySeries(words: DictionaryWord[]): SeriesGroup[] {
  const map = new Map<string, DictionaryWord[]>();
  for (const w of words) if (w.series) map.set(w.series, [...(map.get(w.series) ?? []), w]);
  return [...map].map(([title, list]) => {
    const eps = new Map<string, DictionaryWord[]>();
    for (const w of list) eps.set(w.episode ?? "", [...(eps.get(w.episode ?? "") ?? []), w]);
    const episodes = [...eps].map(([e, ws]) => ({ id: seriesId(title, e), title: e || "Без серії", words: ws }))
      .sort((a, b) => a.title.localeCompare(b.title, "uk", { numeric: true }));
    return { id: seriesId(title), title, words: list, episodes };
  }).sort((a, b) => Math.max(...b.words.map((w) => w.addedAt)) - Math.max(...a.words.map((w) => w.addedAt)));
}

export function findSeries(words: DictionaryWord[], id: string): { title: string; words: DictionaryWord[] } | null {
  for (const s of groupBySeries(words)) {
    if (s.id === id) return { title: s.title, words: s.words };
    const e = s.episodes.find((x) => x.id === id);
    if (e) return { title: `${s.title}, ${e.title}`, words: e.words };
  }
  return null;
}
