import { z } from "zod";

export const Example = z.object({
  en: z.string(),
  ua: z.string().optional(),
  note: z.string().optional(),
});

export const TheoryBlock = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("text"),
    text: z.string(),
  }),
  z.object({
    kind: z.literal("examples"),
    title: z.string().optional(),
    items: z.array(Example),
  }),
  z.object({
    kind: z.literal("table"),
    title: z.string().optional(),
    head: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
  z.object({
    kind: z.literal("tip"),
    tone: z.enum(["info", "warn"]).default("info"),
    text: z.string(),
  }),
  z.object({
    kind: z.literal("mistakes"),
    title: z.string().optional(),
    items: z
      .array(
        z.object({
          wrong: z.string(),
          right: z.string(),
          why: z.string().optional(),
        }),
      )
      .min(1),
  }),
  z.object({
    kind: z.literal("recap"),
    title: z.string().optional(),
    items: z.array(z.string()).min(1),
  }),
]);

export const Word = z.object({
  en: z.string(),
  ua: z.string(),
  collocation: z.string().optional(),
  example: z.string().optional(),
  exampleUa: z.string().optional(),
  note: z.string().optional(),
  core: z.boolean().optional(),
});

export const CheckWord = z.object({
  en: z.string(),
  ua: z.string(),
});

export const ExerciseData = z
  .object({
    kind: z.string(),
    instruction: z.string(),
  })
  .passthrough();

export const TextLine = z.object({
  speaker: z.string().optional(),
  voice: z.string().optional(),
  text: z.string(),
});

export const Part = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("theory"),
    id: z.string(),
    title: z.string(),
    source: z.string().optional(),
    blocks: z.array(TheoryBlock),
  }),
  z.object({
    type: z.literal("exercise"),
    id: z.string(),
    title: z.string(),
    exercise: ExerciseData,
  }),
  z.object({
    type: z.literal("words"),
    id: z.string(),
    title: z.string(),
    source: z.string().optional(),
    words: z.array(Word),
  }),
  z.object({
    type: z.literal("topicMap"),
    id: z.string(),
    title: z.string(),
    source: z.string().optional(),
    intro: z.string().optional(),
    groups: z
      .array(
        z.object({
          title: z.string(),
          words: z.array(Word).min(1),
        }),
      )
      .min(1),
  }),
  z.object({
    type: z.literal("wordCheck"),
    id: z.string(),
    title: z.string(),
    source: z.string().optional(),
    words: z.array(CheckWord).min(1),
  }),
  z.object({
    type: z.literal("speaking"),
    id: z.string(),
    title: z.string(),
    task: z.string(),
    duration: z.string(),
    questions: z.array(z.string()),
    useGrammar: z.array(z.string()),
    useWords: z.array(z.string()),
    prompt: z.string(),
  }),
  z.object({
    type: z.literal("speakingReview"),
    id: z.string(),
    title: z.string(),
    reviewPrompt: z.string(),
  }),
  z.object({
    type: z.literal("text"),
    id: z.string(),
    title: z.string(),
    mode: z.enum(["read", "listen"]),
    before: z.string().optional(),
    task: z.string(),
    lines: z.array(TextLine),
    showTranscript: z.boolean().default(true),
  }),
  z.object({
    type: z.literal("shadowing"),
    id: z.string(),
    title: z.string(),
    lines: z.array(TextLine),
  }),
  z.object({
    type: z.literal("testReport"),
    id: z.string(),
    title: z.string(),
    tests: z
      .array(
        z.object({
          title: z.string(),
          units: z.string(),
          parts: z.array(z.string()).min(1),
        }),
      )
      .min(1),
  }),
  z.object({
    type: z.literal("summary"),
    id: z.string(),
    title: z.string(),
    checklist: z.array(z.string()),
  }),
]);

export const StepKind = z.enum(["warmup", "grammar", "vocabulary", "speaking", "reading", "listening", "writing", "test", "summary"]);

export const Step = z.object({
  id: z.string(),
  kind: StepKind,
  title: z.string(),
  parts: z.array(Part).min(1),
});

export const Lesson = z.object({
  id: z.string(),
  schemaVersion: z.literal(1),
  title: z.string(),
  goal: z.string(),
  minutes: z.number(),
  steps: z.array(Step).min(1),
});

export function resolveTexts(e) {
  if (!e || typeof e != "object") return e;
  const t = e,
    n = t.texts ?? {},
    r = (t.steps ?? []).map((a) => ({
      ...a,
      parts: (a.parts ?? []).map((o) => {
        if (typeof o.textId == "string") {
          const { textId, ...c } = o;
          if (!(textId in n)) throw new Error(`Невідомий textId: ${textId}`);
          return {
            ...c,
            lines: n[textId],
          };
        }
        return o;
      }),
    })),
    { texts, ...l } = t;
  return {
    ...l,
    steps: r,
  };
}

export async function loadLesson(e) {
  const t = await fetch(`./content/lessons/${e}.json`);
  if (!t.ok) throw new Error("Урок ще не готовий");
  return Lesson.parse(resolveTexts(await t.json()));
}

export function partKey(e, t) {
  return `${e}.${t}`;
}
