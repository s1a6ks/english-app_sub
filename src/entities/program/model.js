import { z } from "zod";

export const SessionType = z.enum([
  "Вхідний тест",
  "Діагностика",
  "Урок",
  "Блок-перевірка",
  "Writing",
  "Консолідація",
  "Фінал",
  "Граматика",
  "Слова",
  "Перевірка",
]);

export const ProgramSession = z.object({
  id: z.string(),
  level: z.enum(["A2", "B1"]),
  block: z.number(),
  type: SessionType,
  grammarUnit: z.string(),
  grammarTopic: z.string(),
  vocabUnit: z.string(),
  vocabTopic: z.string(),
  speaking: z.string(),
  rl: z.enum(["R", "L", ""]),
  rlTopic: z.string(),
  writing: z.string(),
  exam: z.string(),
  notes: z.string(),
  parts: z.array(z.string()).optional(),
  minutes: z.number().optional(),
});

export const ProgramBlock = z.object({
  n: z.number(),
  name: z.string(),
  goal: z.string(),
  criterion: z.string(),
  writing: z.string(),
});

export const ProgramLevel = z.object({
  id: z.enum(["A2", "B1"]),
  title: z.string(),
  subtitle: z.string(),
  books: z.array(z.string()),
  blocks: z.array(ProgramBlock),
  sessions: z.array(ProgramSession),
});

export const Program = z.object({
  version: z.number(),
  levels: z.array(ProgramLevel),
  availableLessons: z.array(z.string()),
});

export async function loadProgram() {
  const e = await fetch("./content/program.json");
  if (!e.ok) throw new Error("Не вдалося завантажити програму");
  return Program.parse(await e.json());
}

export function findSession(e, t) {
  for (const n of e.levels) {
    const r = n.sessions.find((s) => s.id === t);
    if (r)
      return {
        level: n,
        session: r,
      };
  }
  return null;
}

export function unitRange(e) {
  const t = (e.match(/\d+/g) ?? []).map(Number).filter((s) => s > 0);
  if (!t.length) return "";
  const n = Math.min(...t),
    r = Math.max(...t);
  return n === r ? `Unit ${n}` : `Units ${n}–${r}`;
}

export function sessionLabel(e, t) {
  const n = e.id.split("-")[1] ?? "";
  return e.type === "Вхідний тест"
    ? "Вхідний тест"
    : e.type === "Діагностика"
      ? `Діагностика ${n.replace(/\D/g, "")}`
      : e.type === "Фінал"
        ? "Фінальна перевірка"
        : e.type === "Граматика"
          ? `Граматика ${e.block}`
          : e.type === "Слова"
            ? "Слова"
            : e.type === "Перевірка"
              ? "Перевірка"
              : e.type === "Writing"
                ? `Письмо ${t ? t.sessions.filter((s) => s.type === "Writing").findIndex((s) => s.id === e.id) + 1 : Number(n.replace(/\D/g, ""))}`
                : `Заняття ${Number(n)}`;
}

export function stageGroups(e) {
  if (!e.some((n) => n.type === "Граматика"))
    return [
      {
        title: "",
        items: e,
      },
    ];
  const t = (n, r) => ({
    title: n,
    items: e.filter(r),
  });
  return [
    t("Граматика", (n) => n.type === "Граматика"),
    t("Теми слів", (n) => n.type === "Слова"),
    t("Наприкінці", (n) => n.type !== "Граматика" && n.type !== "Слова"),
  ].filter((n) => n.items.length);
}

export function nextGrammar(e, t) {
  return e.levels.flatMap((n) => n.sessions).find((n) => n.type === "Граматика" && !t(n.id)) ?? null;
}

export function sessionTitle(e) {
  switch (e.type) {
    case "Вхідний тест":
      return "Зовнішній тест рівня";
    case "Діагностика":
      return `Перевірка граматики ${unitRange(e.grammarTopic)}`;
    case "Writing":
      return e.writing.replace(/\s+—\s+[\d–]+\s*слів$/, "");
    case "Фінал":
      return e.level === "A2" ? "Фінальна перевірка Strong A2" : "Фінальна перевірка Strong B1";
    case "Слова":
      return e.vocabTopic;
    default:
      return e.grammarTopic;
  }
}

export function labelById(e, t) {
  if (!e) return "";
  const n = findSession(e, t);
  if (!n) return "";
  const r = sessionLabel(n.session, n.level);
  return n.session.type === "Слова" ? `${r}: ${n.session.vocabTopic}` : r;
}
