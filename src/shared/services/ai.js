import { matchesAny } from "@/shared/lib/text";
import { useCapability } from "@/shared/platform/claude";

export const CASUAL =
  'The learner types casually. NEVER treat capital letters, punctuation, missing apostrophes, extra spaces or British/American spelling as mistakes: do not lower "ok" for them and do not mention them.';

export class AiService {
  constructor(t) {
    this.s = t;
  }
  async checkSentences({ task, target, sentences }) {
    const s = [
        "You are a friendly English teacher for a Ukrainian-speaking learner at level A2–B1.",
        `Task given to the learner: ${task}`,
        `Target grammar/vocabulary: ${target}`,
        "Mark a sentence wrong only for a real mistake in grammar, word choice, word order or spelling. If it is correct English, ok is true, even when it differs from the expected answer or could sound better.",
        CASUAL,
        'Return ONLY JSON: an array of objects {"sentence": original, "ok": boolean, "corrected": corrected natural version (same as original if ok), "explanation": short explanation in Ukrainian (empty if ok)}.',
        "Sentences:",
        ...sentences.map((a, o) => `${o + 1}. ${a}`),
      ].join(`
`),
      l = await this.s.json(s, {
        modelTier: "quick",
      });
    return Array.isArray(l)
      ? l.map((a) =>
          !a.ok && a.corrected && matchesAny(a.sentence, [a.corrected])
            ? {
                ...a,
                ok: true,
              }
            : a,
        )
      : [];
  }
  async checkEssay({ task, words, checklist, text, level }) {
    const a = [
        `You are an English teacher checking a written task of a Ukrainian-speaking learner at level ${level}.`,
        `Task: ${task}`,
        `Required length: ${words.min}–${words.max} words.`,
        `Criteria: ${checklist.join("; ")}`,
        "Assess grammar, vocabulary, natural phrasing, word order, articles and prepositions, coherence and whether the task is fulfilled. Be encouraging but precise.",
        CASUAL,
        `Return ONLY JSON: {"summary": 2–3 sentences in Ukrainian, "criteria": [{"name": criterion in Ukrainian, "ok": boolean, "comment": short Ukrainian comment}], "corrected": the full corrected text in English (keep the learner's ideas), "mistakes": [{"wrong": fragment, "correct": fragment, "explanation": short Ukrainian}]}`,
        "Text:",
        text.slice(0, 4e3),
      ].join(`
`),
      o = await this.s.json(a, {
        modelTier: "default",
      });
    return {
      summary: o?.summary ?? "",
      criteria: o?.criteria ?? [],
      corrected: o?.corrected ?? "",
      mistakes: o?.mistakes ?? [],
    };
  }
  async extractMistakes(t) {
    const n = [
        "Below is feedback from a speaking practice session. Extract every concrete mistake.",
        'Return ONLY JSON: an array of {"wrong": what the learner said, "correct": the correct version, "explanation": short explanation in Ukrainian}.',
        "Feedback:",
        t.slice(0, 6e3),
      ].join(`
`),
      r = await this.s.json(n, {
        modelTier: "quick",
      });
    return Array.isArray(r) ? r : [];
  }
}

export let aiCache = null;

export function getAi() {
  aiCache ?? (aiCache = useCapability("sample").then((e) => (e && typeof e.json == "function" ? new AiService(e) : null)));
  return aiCache;
}

export function sentencesPrompt(e, t, n) {
  return [
    "Ти — вчитель англійської. Мій рівень A2–B1.",
    `Завдання: ${e}`,
    `Цільова граматика/лексика: ${t}`,
    "Перевір кожне речення: граматика, вибір слів, природність. Великі літери, розділові знаки й апострофи не враховуй. Для кожного напиши: ✅ або ❌, виправлений варіант і коротке пояснення українською.",
    "",
    ...n.map((r, s) => `${s + 1}. ${r}`),
  ].join(`
`);
}

export function essayPrompt(e, t, n, r) {
  return [
    "Ти — вчитель англійської. Мій рівень A2–B1. Перевір мою письмову роботу.",
    `Завдання: ${e}`,
    `Обсяг: ${t.min}–${t.max} слів.`,
    `Критерії: ${n.join("; ")}`,
    "Великі літери, розділові знаки й апострофи не враховуй.",
    "Дай: 1) коротку оцінку українською; 2) список помилок у форматі ❌ як у мене → ✅ як правильно — пояснення; 3) повний виправлений текст англійською.",
    "",
    r,
  ].join(`
`);
}
