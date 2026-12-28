import { useState } from "react";
import { z } from "zod";
import { matchesAny } from "@/shared/lib/text";
import { getAi } from "@/shared/services/ai";
import { inputCls, Feedback, Button } from "@/shared/ui";

export function toMistake(e, t, n) {
  const r = t.trim();
  return n === "gap" && e.prompt.includes("___")
    ? {
        wrong: e.prompt.replace("___", r || "___"),
        correct: e.prompt.replace("___", e.answers[0]),
        explanation: e.explain,
      }
    : n === "translate"
      ? {
          wrong: r,
          correct: e.answers[0],
          explanation: e.explain,
          context: e.prompt,
        }
      : {
          wrong: r || e.prefill || e.prompt,
          correct: e.answers[0],
          explanation: e.explain,
          context: n === "fix" ? undefined : e.prompt,
        };
}

export function TypedItems({ items, mode, saved, onComplete, aiTask }) {
  const [l, a] = useState(() => (Array.isArray(saved) ? saved : items.map((_) => _.prefill ?? ""))),
    [o, u] = useState(false),
    [c, f] = useState({}),
    [p, x] = useState("idle"),
    [y, w] = useState({}),
    k = (_) => c[_] || matchesAny(l[_], items[_].answers),
    N = items.every((_, v) => k(v)),
    h = mode !== "gap",
    d = l.every((_) => _.trim().length > 0),
    m = () => u(true),
    g = async () => {
      const _ = await getAi();
      if (!_) {
        x("none");
        return;
      }
      x("busy");
      const v = items.map((C, R) => R).filter((C) => !k(C));
      try {
        const C = await _.checkSentences({
            task: aiTask,
            target: v.map((I) => `${items[I].prompt} → expected like: ${items[I].answers[0]}`).join(" | "),
            sentences: v.map((I) => l[I]),
          }),
          R = {},
          $ = {};
        C.forEach((I, D) => {
          const Q = v[D];
          Q !== undefined && (I.ok ? (R[Q] = true) : ($[Q] = `${I.corrected}${I.explanation ? " — " + I.explanation : ""}`));
        });
        f((I) => ({
          ...I,
          ...R,
        }));
        w($);
      } catch {}
      x("idle");
    },
    S = () => {
      const _ = items.flatMap((v, C) => (matchesAny(l[C], v.answers) || c[C] ? [] : [toMistake(v, l[C], mode)]));
      onComplete({
        answers: l,
        wrong: _,
      });
    };
  return (
    <div className="space-y-5">
      {items.map((_, v) => {
        const C = k(v);
        return (
          <div key={v}>
            <div className="mb-2 font-medium">
              <span className="mr-2 text-muted">{v + 1}.</span>
              {_.prompt}
            </div>
            <input
              className={`${inputCls} ${o ? (C ? "border-ok" : h ? "border-ink/40" : "border-bad") : ""}`}
              value={l[v]}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={mode === "translate" ? "Переклад англійською" : mode === "gap" ? "Впиши пропущене" : ""}
              onChange={(R) => {
                const $ = R.target.value;
                a((I) => I.map((D, Q) => (Q === v ? $ : D)));
                o &&
                  f((I) => ({
                    ...I,
                    [v]: false,
                  }));
              }}
            />
            {_.hint && !o && (
              <div className="mt-1 text-sm text-muted">
                {"Підказка: "}
                {_.hint}
              </div>
            )}
            {o && C && <Feedback ok>Правильно{c[v] && !matchesAny(l[v], _.answers) ? " (зараховано)" : ""}</Feedback>}
            {o && !C && (
              <div className={`mt-2 rounded-lg px-3 py-2 text-sm ${h ? "bg-paper text-ink" : "bg-bad/10 text-bad"}`}>
                <div>
                  {h ? "Зразок" : "Правильно"}
                  {": "}
                  <b>{_.answers[0]}</b>
                  {_.answers.length > 1 && (
                    <span className="opacity-80">
                      {" (або: "}
                      {_.answers.slice(1).join(" / ")})
                    </span>
                  )}
                </div>
                {_.explain && <div className="mt-1">{_.explain}</div>}
                {y[v] && (
                  <div className="mt-1">
                    {"ШІ: "}
                    {y[v]}
                  </div>
                )}
                <button
                  type="button"
                  className="mt-1 min-h-[36px] text-sm font-semibold underline"
                  onClick={() =>
                    f((R) => ({
                      ...R,
                      [v]: true,
                    }))
                  }
                >
                  У мене теж правильно
                </button>
              </div>
            )}
          </div>
        );
      })}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        {o ? (
          <span className="text-sm text-muted">
            {N ? "Усе збігається" : h ? "Звір зі зразком: можна сказати й інакше" : "Звір відповіді"}
          </span>
        ) : (
          <span className="text-sm text-muted">Заповни всі поля й перевір</span>
        )}
        <div className="flex flex-wrap gap-2">
          {!o && (
            <Button disabled={!d} onClick={m}>
              Перевірити
            </Button>
          )}
          {o && !N && mode !== "gap" && p !== "none" && (
            <Button variant="soft" disabled={p === "busy"} onClick={g}>
              {p === "busy" ? "ШІ перевіряє…" : "Перевірити ШІ"}
            </Button>
          )}
          {o && <Button onClick={S}>Готово</Button>}
        </div>
      </div>
      {p === "none" && <p className="text-sm text-muted">Вбудований ШІ тут недоступний. Звір зі зразком і виріши сам.</p>}
    </div>
  );
}

export const gapSchema = z.object({
  kind: z.literal("gap"),
  instruction: z.string(),
  items: z
    .array(
      z.object({
        text: z.string(),
        answers: z.array(z.string()).min(1),
        hint: z.string().optional(),
        explain: z.string().optional(),
      }),
    )
    .min(1),
});

export const fixSchema = z.object({
  kind: z.literal("fix"),
  instruction: z.string(),
  items: z
    .array(
      z.object({
        wrong: z.string(),
        answers: z.array(z.string()).min(1),
        explain: z.string().optional(),
      }),
    )
    .min(1),
});

export const translateSchema = z.object({
  kind: z.literal("translate"),
  instruction: z.string(),
  items: z
    .array(
      z.object({
        ua: z.string(),
        answers: z.array(z.string()).min(1),
        hint: z.string().optional(),
        explain: z.string().optional(),
      }),
    )
    .min(1),
});

export const gapPlugin = {
  kind: "gap",
  label: "Пропуски",
  schema: gapSchema,
  Component: ({ data, ...t }) => (
    <TypedItems
      mode="gap"
      aiTask={data.instruction}
      items={data.items.map((n) => ({
        prompt: n.text,
        answers: n.answers,
        hint: n.hint,
        explain: n.explain,
      }))}
      {...t}
    />
  ),
};

export const fixPlugin = {
  kind: "fix",
  label: "Виправ помилку",
  schema: fixSchema,
  Component: ({ data, ...t }) => (
    <TypedItems
      mode="fix"
      aiTask={data.instruction}
      items={data.items.map((n) => ({
        prompt: n.wrong,
        prefill: n.wrong,
        answers: n.answers,
        explain: n.explain,
      }))}
      {...t}
    />
  ),
};

export const translatePlugin = {
  kind: "translate",
  label: "Переклад",
  schema: translateSchema,
  Component: ({ data, ...t }) => (
    <TypedItems
      mode="translate"
      aiTask={`Translate from Ukrainian into English. ${data.instruction}`}
      items={data.items.map((n) => ({
        prompt: n.ua,
        answers: n.answers,
        hint: n.hint,
        explain: n.explain,
      }))}
      {...t}
    />
  ),
};
