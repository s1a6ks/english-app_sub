import { useState } from "react";
import { z } from "zod";
import { getAi, sentencesPrompt } from "@/shared/services/ai";
import { Feedback, Button } from "@/shared/ui";
import { copyText } from "@/shared/lib/clipboard";

export const freeSchema = z.object({
  kind: z.literal("free"),
  instruction: z.string(),
  task: z.string(),
  target: z.string(),
  count: z.number().min(1),
  examples: z.array(z.string()).default([]),
});

export function Free({ data, saved, onComplete }) {
  const [r, s] = useState(() => (typeof saved == "object" && saved && "text" in saved ? String(saved.text) : "")),
    [l, a] = useState(null),
    [o, u] = useState("idle"),
    [c, f] = useState(false),
    p = r
      .split(
        `
`,
      )
      .map((k) => k.trim())
      .filter(Boolean),
    x = p.length >= data.count,
    y = async () => {
      const k = await getAi();
      if (!k) {
        u("none");
        return;
      }
      u("busy");
      try {
        a(
          await k.checkSentences({
            task: data.task,
            target: data.target,
            sentences: p,
          }),
        );
        u("idle");
      } catch {
        u("error");
      }
    },
    w = () =>
      onComplete({
        answers: {
          text: r,
          result: l,
        },
        wrong: (l ?? [])
          .filter((k) => !k.ok)
          .map((k) => ({
            wrong: k.sentence,
            correct: k.corrected,
            explanation: k.explanation,
          })),
      });
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-level-soft/60 p-4 text-[15px]">
        <div className="font-semibold">{data.task}</div>
        {data.examples.length > 0 && (
          <div className="mt-2 text-muted">
            {"Наприклад: "}
            {data.examples.map((k, N) => (
              <span key={N} className="block italic">
                {k}
              </span>
            ))}
          </div>
        )}
      </div>
      <textarea
        value={r}
        onChange={(k) => {
          s(k.target.value);
          a(null);
        }}
        rows={Math.max(4, data.count + 1)}
        placeholder={`Кожне речення з нового рядка (мінімум ${data.count})`}
        className="w-full rounded-xl border border-line bg-sheet px-3 py-2.5 text-base leading-relaxed focus:border-level focus:outline-none"
        spellCheck={false}
      />
      <div className="text-sm text-muted">
        {"Речень: "}
        {p.length}
        {" / "}
        {data.count}
      </div>
      {l && (
        <div className="space-y-2">
          {l.map((k, N) => (
            <Feedback key={N} ok={k.ok}>
              <div className="font-medium">{k.sentence}</div>
              {!k.ok && (
                <div className="mt-1">
                  {"→ "}
                  <b>{k.corrected}</b>
                  {k.explanation && (
                    <span>
                      {" — "}
                      {k.explanation}
                    </span>
                  )}
                </div>
              )}
            </Feedback>
          ))}
        </div>
      )}
      {o === "none" && <p className="text-sm text-muted">Вбудований ШІ тут недоступний. Скопіюй речення в ChatGPT — запит уже готовий.</p>}
      {o === "error" && <p className="text-sm text-bad">Не вдалося перевірити. Спробуй ще раз або скопіюй у ChatGPT.</p>}
      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <Button
          variant="ghost"
          disabled={!x}
          onClick={async () => {
            f(await copyText(sentencesPrompt(data.task, data.target, p)));
          }}
        >
          {c ? "Скопійовано" : "Копіювати для ChatGPT"}
        </Button>
        {o !== "none" && (
          <Button variant="soft" disabled={!x || o === "busy"} onClick={y}>
            {o === "busy" ? "Перевіряю…" : "Перевірити ШІ"}
          </Button>
        )}
        <Button disabled={!x} onClick={w}>
          Готово
        </Button>
      </div>
    </div>
  );
}

export const freePlugin = {
  kind: "free",
  label: "Власні речення",
  schema: freeSchema,
  Component: Free,
};
