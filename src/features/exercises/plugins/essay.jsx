import { useState } from "react";
import { z } from "zod";
import { getAi, essayPrompt } from "@/shared/services/ai";
import { Feedback, Button } from "@/shared/ui";
import { copyText } from "@/shared/lib/clipboard";

export const essaySchema = z.object({
  kind: z.literal("essay"),
  instruction: z.string(),
  task: z.string(),
  level: z.string().default("A2"),
  words: z.object({
    min: z.number(),
    max: z.number(),
  }),
  checklist: z.array(z.string()).min(1),
  useLanguage: z.array(z.string()).default([]),
  model: z.string().optional(),
});

export const countWords = (e) => (e.trim().match(/[A-Za-z0-9’']+/g) ?? []).length;

export function Essay({ data, saved, onComplete }) {
  const r = saved ?? {},
    [s, l] = useState(r.text ?? ""),
    [a, o] = useState(r.check ?? null),
    [u, c] = useState("idle"),
    [f, p] = useState(false),
    [x, y] = useState(false),
    w = countWords(s),
    k = w >= data.words.min,
    N = w === 0 ? "text-muted" : w < data.words.min || w > data.words.max + 20 ? "text-bad" : "text-ok",
    h = async () => {
      const d = await getAi();
      if (!d) {
        c("none");
        return;
      }
      c("busy");
      try {
        o(
          await d.checkEssay({
            task: data.task,
            words: data.words,
            checklist: data.checklist,
            text: s,
            level: data.level,
          }),
        );
        c("idle");
      } catch {
        c("error");
      }
    };
  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-level-soft/70 p-4">
        <div className="text-sm font-semibold text-level">
          {"Завдання · "}
          {data.words.min}–{data.words.max}
          {" слів"}
        </div>
        <div className="mt-1 whitespace-pre-line text-[16px] font-medium leading-relaxed">{data.task}</div>
      </div>
      <div>
        <div className="mb-2 font-semibold">Що має бути в тексті</div>
        <ul className="space-y-1">
          {data.checklist.map((d) => (
            <li key={d} className="flex gap-2 text-[15px]">
              <span className="text-level">•</span>
              {d}
            </li>
          ))}
        </ul>
        {data.useLanguage.length > 0 && (
          <div className="mt-2 text-[15px] text-muted">
            {"Корисні фрази: "}
            <i>{data.useLanguage.join(" · ")}</i>
          </div>
        )}
      </div>
      <div>
        <textarea
          value={s}
          onChange={(d) => {
            l(d.target.value);
            o(null);
          }}
          rows={9}
          spellCheck={false}
          placeholder="Пиши тут англійською…"
          className="w-full rounded-xl border border-line bg-sheet px-3 py-2.5 text-base leading-relaxed focus:border-level focus:outline-none"
        />
        <div className={`mt-1 text-sm font-semibold ${N}`}>
          {"Слів: "}
          {w}
          {" (потрібно "}
          {data.words.min}–{data.words.max})
        </div>
      </div>
      {a && (
        <div className="space-y-3 rounded-xl border border-line p-4">
          <div className="font-semibold">Перевірка</div>
          <p className="text-[15px]">{a.summary}</p>
          <ul className="space-y-1">
            {a.criteria.map((d, m) => (
              <li key={m} className="text-[15px]">
                <span className={d.ok ? "text-ok" : "text-bad"}>{d.ok ? "✓" : "✗"}</span> <b>{d.name}</b>
                {d.comment && ` — ${d.comment}`}
              </li>
            ))}
          </ul>
          {a.mistakes.map((d, m) => (
            <Feedback key={m} ok={false}>
              <span className="line-through">{d.wrong}</span>
              {" → "}
              <b>{d.correct}</b>
              {d.explanation && ` — ${d.explanation}`}
            </Feedback>
          ))}
          {a.corrected && (
            <details className="text-[15px]">
              <summary className="cursor-pointer font-semibold text-level">Виправлена версія</summary>
              <p className="mt-2 whitespace-pre-line">{a.corrected}</p>
            </details>
          )}
        </div>
      )}
      {u === "none" && <p className="text-sm text-muted">Вбудований ШІ тут недоступний — скопіюй текст у ChatGPT, запит уже готовий.</p>}
      {u === "error" && <p className="text-sm text-bad">Не вдалося перевірити. Спробуй ще раз або скопіюй у ChatGPT.</p>}
      {data.model && (
        <div>
          <button type="button" className="text-sm font-semibold text-level underline" onClick={() => y((d) => !d)}>
            {x ? "Сховати зразок" : "Показати зразок відповіді"}
          </button>
          {x && <p className="mt-2 whitespace-pre-line rounded-xl bg-paper p-4 text-[15px] italic">{data.model}</p>}
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <Button
          variant="ghost"
          disabled={!k}
          onClick={async () => p(await copyText(essayPrompt(data.task, data.words, data.checklist, s)))}
        >
          {f ? "Скопійовано" : "Копіювати для ChatGPT"}
        </Button>
        {u !== "none" && (
          <Button variant="soft" disabled={!k || u === "busy"} onClick={h}>
            {u === "busy" ? "Перевіряю…" : "Перевірити ШІ"}
          </Button>
        )}
        <Button
          disabled={!k}
          onClick={() =>
            onComplete({
              answers: {
                text: s,
                check: a,
              },
              wrong: (a?.mistakes ?? []).map((d) => ({
                wrong: d.wrong,
                correct: d.correct,
                explanation: d.explanation,
              })),
            })
          }
        >
          Зберегти роботу
        </Button>
      </div>
    </div>
  );
}

export const essayPlugin = {
  kind: "essay",
  label: "Письмо",
  schema: essaySchema,
  Component: Essay,
};
