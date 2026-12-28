import { useState, useMemo } from "react";
import { z } from "zod";
import { Feedback, Button } from "@/shared/ui";

export const choiceSchema = z.object({
  kind: z.literal("choice"),
  instruction: z.string(),
  items: z
    .array(
      z.object({
        q: z.string(),
        options: z.array(z.string()).min(2),
        answer: z.number(),
        explain: z.string().optional(),
      }),
    )
    .min(1),
});

export function hash(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n++) {
    t ^= e.charCodeAt(n);
    t = Math.imul(t, 16777619);
  }
  return t >>> 0;
}

export function optionOrder(e, t, n) {
  const r = t.map((l, a) => a);
  if (n) return r;
  let s = hash(e + "|" + t.join("|")) || 1;
  for (let l = r.length - 1; l > 0; l--) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    const a = s % (l + 1);
    [r[l], r[a]] = [r[a], r[l]];
  }
  return r;
}

export function Choice({ data, saved, onComplete }) {
  const [r, s] = useState(() => (Array.isArray(saved) ? saved : data.items.map(() => null))),
    l = r.every((f) => f !== null),
    a = data.items.length > 1 && data.items.every((f) => f.options.join("|") === data.items[0].options.join("|")),
    o = useMemo(() => data.items.map((f) => optionOrder(f.q, f.options, a)), [data, a]),
    u = r.filter((f, p) => f === data.items[p].answer).length,
    c = () =>
      onComplete({
        answers: r,
        wrong: data.items.flatMap((f, p) =>
          r[p] !== f.answer
            ? [
                {
                  wrong: f.q.replace("___", `[${f.options[r[p]]}]`),
                  correct: f.q.replace("___", f.options[f.answer]),
                  explanation: f.explain,
                },
              ]
            : [],
        ),
      });
  return (
    <div className="space-y-5">
      {data.items.map((f, p) => {
        const x = r[p];
        return (
          <div key={p}>
            <div className="mb-2 font-medium">
              <span className="mr-2 text-muted">{p + 1}.</span>
              {f.q}
            </div>
            <div className="flex flex-wrap gap-2">
              {o[p].map((y) => {
                const w = f.options[y],
                  k = x === null ? "idle" : y === f.answer ? "right" : y === x ? "wrong" : "dim",
                  N = {
                    idle: "border-line bg-sheet hover:border-level",
                    right: "border-ok bg-ok/10 text-ok",
                    wrong: "border-bad bg-bad/10 text-bad",
                    dim: "border-line opacity-50",
                  }[k];
                return (
                  <button
                    key={y}
                    type="button"
                    disabled={x !== null}
                    onClick={() => s((h) => h.map((d, m) => (m === p ? y : d)))}
                    className={`min-h-[44px] rounded-xl border px-4 text-[15px] font-medium transition-colors ${N}`}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
            {x !== null && x !== f.answer && f.explain && <Feedback ok={false}>{f.explain}</Feedback>}
          </div>
        );
      })}
      {l && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <span />
          <div className="flex gap-2">
            {u < data.items.length && (
              <Button variant="ghost" onClick={() => s(data.items.map(() => null))}>
                Ще раз
              </Button>
            )}
            <Button onClick={c}>Готово</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export const choicePlugin = {
  kind: "choice",
  label: "Вибір варіанта",
  schema: choiceSchema,
  Component: Choice,
};
