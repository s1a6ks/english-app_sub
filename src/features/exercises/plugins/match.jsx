import { useMemo, useState } from "react";
import { z } from "zod";
import { Button } from "@/shared/ui";

export const matchSchema = z.object({
  kind: z.literal("match"),
  instruction: z.string(),
  pairs: z
    .array(
      z.object({
        left: z.string(),
        right: z.string(),
      }),
    )
    .min(2),
});

export function shuffle(e, t) {
  const n = [...e];
  let r = t;
  for (let s = n.length - 1; s > 0; s--) {
    r = (r * 9301 + 49297) % 233280;
    const l = Math.floor((r / 233280) * (s + 1));
    [n[s], n[l]] = [n[l], n[s]];
  }
  return n;
}

export function Match({ data, saved, onComplete }) {
  const r = useMemo(
      () =>
        shuffle(
          data.pairs.map((c) => c.right),
          data.pairs.length * 7 + 3,
        ),
      [data],
    ),
    [s, l] = useState(() => (Array.isArray(saved) ? saved : data.pairs.map(() => ""))),
    [a, o] = useState(false),
    u = (c) => s[c] === data.pairs[c].right;
  return (
    <div className="space-y-3">
      {data.pairs.map((c, f) => (
        <div key={f} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div className="font-semibold">{c.left}</div>
          <select
            value={s[f]}
            onChange={(p) => {
              const x = p.target.value;
              l((y) => y.map((w, k) => (k === f ? x : w)));
              o(false);
            }}
            className={`min-h-[44px] w-full rounded-xl border bg-sheet px-3 text-base ${a ? (u(f) ? "border-ok" : "border-bad") : "border-line"}`}
          >
            <option value="">— обери —</option>
            {r.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        {a ? <span /> : <span />}
        <div className="flex gap-2">
          <Button variant={a ? "ghost" : "primary"} disabled={s.some((c) => !c)} onClick={() => o(true)}>
            Перевірити
          </Button>
          {a && (
            <Button
              onClick={() =>
                onComplete({
                  answers: s,
                  wrong: data.pairs.flatMap((c, f) =>
                    u(f)
                      ? []
                      : [
                          {
                            wrong: `${c.left} = ${s[f]}`,
                            correct: `${c.left} = ${c.right}`,
                          },
                        ],
                  ),
                })
              }
            >
              Готово
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export const matchPlugin = {
  kind: "match",
  label: "Пари",
  schema: matchSchema,
  Component: Match,
};
