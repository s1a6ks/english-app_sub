import { useMemo, useState } from "react";
import { Progress, Button } from "@/shared/ui";
import { SpeakButton } from "@/features/lesson-player/parts/SpeakButton";

export function TopicMapPart({ groups, source, intro, saved, onDone }) {
  const l = useMemo(() => groups.some((d) => d.words.some((m) => m.core)), [groups]),
    a = (d) =>
      groups
        .map((m) => ({
          ...m,
          words: m.words.filter((g) => !!g.core === d),
        }))
        .filter((m) => m.words.length),
    o = useMemo(() => (l ? a(true) : groups), [groups, l]),
    u = useMemo(() => (l ? a(false) : []), [groups, l]),
    c = u.flatMap((d) => d.words),
    f = useMemo(() => o.flatMap((d) => d.words), [o]),
    [p, x] = useState(() => (saved && typeof saved == "object" && !Array.isArray(saved) ? saved : {})),
    [y, w] = useState(0),
    k = f.filter((d) => p[d.en]).length,
    N = (d, m) =>
      x((g) => ({
        ...g,
        [d]: m,
      })),
    h = (d) => d.words.every((m) => p[m.en]);
  return (
    <div>
      {source && (
        <div className="mb-2 text-sm text-muted">
          {"📖 "}
          {source}
        </div>
      )}
      <p className="mb-3 text-[15px] text-muted">
        {intro ??
          (l
            ? `Головні слова теми: ${f.length}. Прослухай і відміть кожне: «Знаю» або «Вчу». Саме їх будеш тренувати у вправах і повторювати.`
            : "Уся лексика теми, розкладена по групах. Прослухай і відміть кожне слово: «Знаю» або «Вчу». Усе піде в словник; повторювати будеш те, що «Вчу».")}
      </p>
      <div className="mb-4 flex items-center gap-3">
        <Progress value={k / f.length} />
        <span className="whitespace-nowrap text-sm text-muted">
          {k}/{f.length}
        </span>
      </div>
      <div className="space-y-3">
        {o.map((d, m) => {
          const g = y === m,
            S = h(d);
          return (
            <section key={d.title} className="rounded-xl border border-line">
              <button
                type="button"
                onClick={() => w(g ? -1 : m)}
                aria-expanded={g}
                className="flex w-full items-center gap-3 p-3 text-left sm:p-4"
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${S ? "bg-level text-white" : "border border-line text-muted"}`}
                >
                  {S ? "✓" : m + 1}
                </span>
                <span className="flex-1 font-semibold">{d.title}</span>
                <span className="text-sm text-muted">
                  {d.words.filter((_) => p[_.en]).length}/{d.words.length}
                </span>
                <span className="text-muted" aria-hidden>
                  {g ? "▴" : "▾"}
                </span>
              </button>
              {g && (
                <div className="border-t border-line">
                  <ul className="divide-y divide-line">
                    {d.words.map((_) => (
                      <li key={_.en} className="flex flex-wrap items-start gap-3 p-3 sm:p-4">
                        <SpeakButton text={[_.en, _.example].filter(Boolean).join(". ")} small />
                        <div className="min-w-[10rem] flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2">
                            <span className="text-[17px] font-bold">{_.en}</span>
                            <span className="text-muted">
                              {"— "}
                              {_.ua}
                            </span>
                          </div>
                          {_.collocation && <div className="mt-0.5 text-sm text-level">{_.collocation}</div>}
                          {_.example && <div className="mt-1 text-[15px] italic">{_.example}</div>}
                          {_.exampleUa && <div className="text-sm text-muted">{_.exampleUa}</div>}
                          {_.note && (
                            <div className="mt-1 text-sm text-muted">
                              {"💡 "}
                              {_.note}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => N(_.en, "known")}
                            className={`min-h-[38px] rounded-lg border px-3 text-sm font-semibold ${p[_.en] === "known" ? "border-ok bg-ok/10 text-ok" : "border-line"}`}
                          >
                            Знаю
                          </button>
                          <button
                            type="button"
                            onClick={() => N(_.en, "learning")}
                            className={`min-h-[38px] rounded-lg border px-3 text-sm font-semibold ${p[_.en] === "learning" ? "border-level bg-level-soft text-level" : "border-line"}`}
                          >
                            Вчу
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap justify-between gap-2 border-t border-line p-3">
                    <button
                      type="button"
                      className="text-sm font-semibold text-muted underline"
                      onClick={() =>
                        d.words.forEach((_) => {
                          p[_.en] || N(_.en, "known");
                        })
                      }
                    >
                      Решту в групі — «Знаю»
                    </button>
                    {m + 1 < o.length && (
                      <Button size="sm" variant="soft" onClick={() => w(m + 1)}>
                        Наступна група
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
      {c.length > 0 && (
        <details className="mt-5 rounded-xl bg-paper">
          <summary className="min-h-[44px] cursor-pointer p-3 font-semibold sm:p-4">
            {"Для ознайомлення: ще "}
            {c.length}
            <span className="block text-sm font-normal text-muted">Відмічати не треба. Захочеш вчити якесь слово — натисни «Вчити».</span>
          </summary>
          {u.map((d) => (
            <div key={d.title} className="px-3 pb-3 sm:px-4">
              <div className="text-sm font-bold text-muted">{d.title}</div>
              <ul className="divide-y divide-line">
                {d.words.map((m) => (
                  <li key={m.en} className="flex items-center gap-3 py-2">
                    <SpeakButton text={m.en} small />
                    <span className="min-w-0 flex-1 text-[15px]">
                      <b>{m.en}</b>{" "}
                      <span className="text-muted">
                        {"— "}
                        {m.ua}
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-pressed={p[m.en] === "learning"}
                      onClick={() =>
                        x((g) => {
                          const S = {
                            ...g,
                          };
                          S[m.en] === "learning" ? delete S[m.en] : (S[m.en] = "learning");
                          return S;
                        })
                      }
                      className={`min-h-[40px] shrink-0 rounded-lg px-3 text-sm font-semibold ${p[m.en] === "learning" ? "bg-level-soft text-level" : "text-muted underline"}`}
                    >
                      {p[m.en] === "learning" ? "Вчу" : "Вчити"}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </details>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="text-sm text-muted">
          {k === f.length
            ? `Знаю: ${f.filter((d) => p[d.en] === "known").length} · Вчу: ${f.filter((d) => p[d.en] === "learning").length}`
            : l
              ? "Відміть головні слова, щоб продовжити"
              : "Відміть усі слова, щоб продовжити"}
        </span>
        <Button
          disabled={k < f.length}
          onClick={() =>
            onDone(
              f.filter((d) => p[d.en] === "known"),
              [...f, ...c].filter((d) => p[d.en] === "learning"),
              p,
            )
          }
        >
          Готово
        </Button>
      </div>
    </div>
  );
}
