import { useState } from "react";
import { Button } from "@/shared/ui";

export const OPTIONS = [
  {
    v: "good",
    t: "Добре засвоєно",
    d: "Конструкції вживаю правильно, помилки поодинокі.",
  },
  {
    v: "consolidate",
    t: "Потрібне закріплення",
    d: "Правило зрозуміле, але помилки повторюються.",
  },
  {
    v: "redo",
    t: "Повторити тему",
    d: "Не можу самостійно застосувати конструкцію.",
  },
];

export function SummaryPart({ checklist, stats, initial, onFinish, skipped }) {
  const [l, a] = useState(initial?.assessment),
    [o, u] = useState(initial?.note ?? "");
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(90px,1fr))] gap-3">
        {stats.map((c) => (
          <div key={c.label} className="rounded-xl bg-paper p-3">
            <div className="font-display text-2xl font-extrabold">{c.value}</div>
            <div className="text-xs text-muted">{c.label}</div>
          </div>
        ))}
      </div>
      {skipped > 0 && (
        <div className="rounded-xl bg-bad/10 p-3 text-sm text-bad">
          {"Відкладено вправ: "}
          {skipped}. Повернись до них через бар кроків зверху — завершити можна й пізніше.
        </div>
      )}
      <div>
        <div className="mb-2 font-semibold">Перевір себе: я можу…</div>
        <ul className="space-y-1.5">
          {checklist.map((c) => (
            <li key={c} className="flex gap-2">
              <span className="text-level">✓</span>
              {c}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <div className="mb-2 font-semibold">Як пройшло?</div>
        <div className="grid gap-2 sm:grid-cols-3">
          {OPTIONS.map((c) => (
            <button
              key={c.v}
              type="button"
              onClick={() => a(c.v)}
              className={`rounded-xl border p-3 text-left ${l === c.v ? "border-level bg-level-soft" : "border-line hover:border-level"}`}
            >
              <div className="font-semibold">{c.t}</div>
              <div className="mt-1 text-sm text-muted">{c.d}</div>
            </button>
          ))}
        </div>
      </div>
      <textarea
        value={o}
        onChange={(c) => u(c.target.value)}
        rows={3}
        placeholder="Нотатка для себе: що було складно, що повторити"
        className="w-full rounded-xl border border-line bg-sheet px-3 py-2.5 text-base focus:border-level focus:outline-none"
      />
      <Button disabled={!l} onClick={() => l && onFinish(l, o)}>
        Завершити
      </Button>
    </div>
  );
}
